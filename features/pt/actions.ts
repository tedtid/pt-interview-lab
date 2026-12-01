"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getVisiblePassage, toPassageView, visiblePassageWhere } from "@/features/content/queries";
import { type ActionResult, loadOwnedSession, nextOrder } from "@/features/practice/session";
import { llmCaller, requireUser, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateJson, LlmError, llmErrorMessage } from "@/lib/llm";
import {
  PT_EVAL_SYSTEM,
  PT_EVAL_VERSION,
  PT_FOLLOWUP_SYSTEM,
  PT_FOLLOWUP_VERSION,
  PT_SUMMARY_SYSTEM,
  PT_SUMMARY_VERSION,
  type ChatLine,
  ptEvalPrompt,
  ptFollowUpPrompt,
  ptSummaryPrompt,
} from "./prompts";
import { enforceRubric, FollowUpSchema, MAX_ANSWER_LENGTH, MAX_FOLLOW_UPS, PtEvaluationSchema, SummarySchema, totalScore } from "./schemas";

const CHOICE_MS = 60 * 1000; // 실전: 지문 선택 1분
const ANSWER_MS = 20 * 60 * 1000; // 실전: 준비 20분
const GRACE_MS = 15 * 1000; // 네트워크 지연 여유

function fail(err: unknown): ActionResult {
  if (err instanceof LlmError) return { ok: false, error: llmErrorMessage(err.code) };
  console.error(err);
  return { ok: false, error: "처리하지 못했어요. 잠시 후 다시 시도해 주세요." };
}

// ───────────── F-PT-01 연습 시작 ─────────────

export type StartState = { error?: string } | undefined;

const startSchema = z.object({
  keywordId: z.string().optional(),
  mode: z.enum(["REAL", "PRACTICE"]),
  single: z.literal("on").optional(),
});

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 랜덤: S급 가중치 (S 6 : A 3 : B 1) */
function pickTier(): "S" | "A" | "B" {
  const r = Math.random() * 10;
  return r < 6 ? "S" : r < 9 ? "A" : "B";
}

export async function startPtSession(_: StartState, formData: FormData): Promise<StartState> {
  const user = await requireUser();
  const parsed = startSchema.safeParse({
    keywordId: formData.get("keywordId") || undefined,
    mode: formData.get("mode"),
    single: formData.get("single") || undefined,
  });
  if (!parsed.success) return { error: "연습 방식을 다시 골라 주세요." };
  const { keywordId, mode, single } = parsed.data;

  const base = visiblePassageWhere(user.id);
  let pool = await prisma.passage.findMany({
    where: keywordId ? { ...base, keywords: { some: { keywordId } } } : { ...base, keywords: { some: { keyword: { tier: pickTier() } } } },
    select: { id: true },
  });
  if (!keywordId && pool.length === 0) pool = await prisma.passage.findMany({ where: base, select: { id: true } });
  if (pool.length === 0) {
    return { error: keywordId ? "이 키워드의 지문이 아직 없어요. 새 지문을 만들어 연습할 수 있어요." : "아직 준비된 지문이 없어요." };
  }

  // 아직 안 풀어 본 지문을 먼저
  const done = new Set(
    (await prisma.practiceSession.findMany({ where: { userId: user.id, passageId: { in: pool.map((p) => p.id) } }, select: { passageId: true } })).map((s) => s.passageId)
  );
  const ordered = [...shuffle(pool.filter((p) => !done.has(p.id))), ...shuffle(pool.filter((p) => done.has(p.id)))];
  const singlePick = mode === "PRACTICE" && single === "on";
  const candidates = ordered.slice(0, singlePick ? 1 : 2).map((p) => p.id);

  const now = Date.now();
  const session = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      type: "PT",
      mode,
      candidatePassageIds: candidates,
      ...(candidates.length === 1
        ? { passageId: candidates[0], status: "ANSWERING", answerDeadline: mode === "REAL" ? new Date(now + ANSWER_MS) : null }
        : { status: "CREATED", choiceDeadline: mode === "REAL" ? new Date(now + CHOICE_MS) : null }),
    },
  });
  redirect(`/pt/${session.id}`);
}

// ───────────── F-PT-02 지문 선택 ─────────────

export async function choosePassage(sessionId: string, passageId: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "PT" || s.status !== "CREATED") return { ok: false, error: "이미 지문을 고른 연습이에요." };

  // 실전 모드에서 시간이 지났으면 첫 번째 지문 (F-PT-02)
  const late = s.choiceDeadline && Date.now() > s.choiceDeadline.getTime() + GRACE_MS;
  const chosen = late || !s.candidatePassageIds.includes(passageId) ? s.candidatePassageIds[0] : passageId;

  await prisma.practiceSession.update({
    where: { id: s.id },
    data: { passageId: chosen, status: "ANSWERING", answerDeadline: s.mode === "REAL" ? new Date(Date.now() + ANSWER_MS) : null },
  });
  refresh();
  return { ok: true };
}

// ───────────── F-PT-04 답변 임시 저장 ─────────────

export async function saveDraft(sessionId: string, text: string): Promise<ActionResult> {
  const user = await requireUser();
  const value = text.slice(0, MAX_ANSWER_LENGTH);
  const r = await prisma.practiceSession.updateMany({
    where: { id: sessionId, userId: user.id, status: "ANSWERING" },
    data: { draftAnswer: value },
  });
  return r.count ? { ok: true } : { ok: false, error: "저장하지 못했어요." };
}

// ───────────── F-PT-05 제출 → 평가 ─────────────

export async function submitAnswer(sessionId: string, text: string, opts: { auto?: boolean } = {}): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "PT" || s.status !== "ANSWERING" || !s.passageId) return { ok: false, error: "이미 제출한 연습이에요." };

  const answer = text.slice(0, MAX_ANSWER_LENGTH).trim();
  if (!answer && !opts.auto) return { ok: false, error: "발표 내용을 입력하면 제출할 수 있어요." };
  // 답변은 먼저 저장 (평가가 실패해도 사라지지 않게)
  await prisma.practiceSession.update({ where: { id: s.id }, data: { draftAnswer: answer } });

  const passage = await getVisiblePassage(user.id, s.passageId);
  if (!passage) return { ok: false, error: "지문을 찾을 수 없어요." };

  try {
    const raw = await generateJson(llmCaller(user), "PT_EVALUATE", {
      system: PT_EVAL_SYSTEM,
      prompt: ptEvalPrompt(passage, answer || "(시간 안에 작성한 내용 없음)"),
      schema: PtEvaluationSchema,
      temperature: 0.2,
    });
    const ev = enforceRubric(raw);
    const total = totalScore(ev);
    await prisma.$transaction([
      prisma.turn.create({ data: { sessionId: s.id, order: 0, role: "USER", content: answer, stage: "ANSWER" } }),
      prisma.evaluation.create({
        data: {
          sessionId: s.id,
          kind: "PT_ANSWER",
          scores: ev.items,
          totalScore: total,
          strengths: ev.strengths,
          improvements: ev.improvements,
          expectedQuestions: ev.expectedQuestions,
          factIssues: ev.factIssues,
          summary: ev.summary,
          promptVersion: PT_EVAL_VERSION,
        },
      }),
      prisma.practiceSession.update({ where: { id: s.id }, data: { status: "EVALUATED", totalScore: total } }),
    ]);
    refresh();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

// ───────────── F-PT-06 꼬리 질문 ─────────────

async function followUpContext(userId: string, sessionId: string) {
  const s = await loadOwnedSession(userId, sessionId);
  if (!s || s.type !== "PT" || !s.passageId) return null;
  const passage = await getVisiblePassage(userId, s.passageId);
  const answer = s.turns.find((t) => t.order === 0 && t.role === "USER")?.content ?? "";
  const ev = s.evaluations.find((e) => e.kind === "PT_ANSWER");
  if (!passage || !ev) return null;
  const chat: ChatLine[] = s.turns.filter((t) => t.order > 0).map((t) => ({ role: t.role, content: t.content, stage: t.stage }));
  return { s, passage, answer, ev, chat };
}

/** 다음 면접관 질문을 만들어 저장 (첫 질문 포함) */
async function askNext(user: SessionUser, sessionId: string): Promise<ActionResult> {
  const ctx = await followUpContext(user.id, sessionId);
  if (!ctx) return { ok: false, error: "연습을 찾을 수 없어요." };
  const { s, passage, answer, ev, chat } = ctx;
  const asked = chat.filter((c) => c.role === "INTERVIEWER").length;
  if (asked >= MAX_FOLLOW_UPS) return completeWithSummary(user, sessionId);

  try {
    const fu = await generateJson(llmCaller(user), "PT_FOLLOW_UP", {
      system: PT_FOLLOWUP_SYSTEM,
      prompt: ptFollowUpPrompt(passage, answer, ev, chat, asked),
      schema: FollowUpSchema,
      temperature: 0.5,
    });
    await prisma.$transaction([
      prisma.turn.create({
        data: {
          sessionId: s.id,
          order: nextOrder(s.turns),
          role: "INTERVIEWER",
          content: fu.question,
          feedback: asked > 0 && fu.feedback ? { text: fu.feedback } : undefined,
          stage: fu.stage,
          promptVersion: PT_FOLLOWUP_VERSION,
        },
      }),
      prisma.practiceSession.update({ where: { id: s.id }, data: { status: "FOLLOW_UP" } }),
    ]);
    refresh();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

export async function startFollowUp(sessionId: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.status !== "EVALUATED") return { ok: false, error: "꼬리 질문을 시작할 수 없는 상태예요." };
  return askNext(user, sessionId);
}

/** 답변 저장 → 다음 질문. text 없이 부르면 (직전 실패 후) 다시 시도 */
export async function replyFollowUp(sessionId: string, text?: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "PT" || s.status !== "FOLLOW_UP") return { ok: false, error: "진행 중인 꼬리 질문이 없어요." };
  const last = s.turns.at(-1);

  if (text !== undefined) {
    const reply = text.slice(0, MAX_ANSWER_LENGTH).trim();
    if (!reply) return { ok: false, error: "답변을 입력해 주세요." };
    if (last?.role !== "INTERVIEWER") return { ok: false, error: "이미 답변했어요. 다음 질문을 기다려 주세요." };
    await prisma.turn.create({ data: { sessionId: s.id, order: nextOrder(s.turns), role: "USER", content: reply } });
  } else if (last?.role !== "USER") {
    return { ok: true };
  }
  return askNext(user, sessionId);
}

// ───────────── F-PT-09 종합 피드백 ─────────────

async function completeWithSummary(user: SessionUser, sessionId: string): Promise<ActionResult> {
  const ctx = await followUpContext(user.id, sessionId);
  if (!ctx) return { ok: false, error: "연습을 찾을 수 없어요." };
  const { s, passage, answer, ev, chat } = ctx;
  try {
    const sum = await generateJson(llmCaller(user), "SUMMARY", {
      system: PT_SUMMARY_SYSTEM,
      prompt: ptSummaryPrompt(passage, answer, `총점 ${s.totalScore}/30. ${ev.summary}`, chat),
      schema: SummarySchema,
      temperature: 0.3,
    });
    await prisma.$transaction([
      prisma.evaluation.create({
        data: {
          sessionId: s.id,
          kind: "SUMMARY",
          strengths: sum.strengths,
          improvements: sum.improvements,
          expectedQuestions: sum.nextPrep,
          summary: sum.summary,
          promptVersion: PT_SUMMARY_VERSION,
        },
      }),
      prisma.practiceSession.update({ where: { id: s.id }, data: { status: "COMPLETED", endedAt: new Date() } }),
    ]);
    refresh();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

export async function endPtInterview(sessionId: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "PT" || (s.status !== "EVALUATED" && s.status !== "FOLLOW_UP")) {
    return { ok: false, error: "종료할 수 없는 상태예요." };
  }
  return completeWithSummary(user, sessionId);
}

// ───────────── F-HIS-03 다시 풀기 ─────────────

export async function retryPt(sessionId: string) {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "PT" || !s.passageId) redirect("/history");
  const passage = await prisma.passage.findFirst({
    where: { id: s.passageId, ...visiblePassageWhere(user.id) },
    include: { keywords: { include: { keyword: true } } },
  });
  if (!passage) redirect("/history");
  toPassageView(passage); // 형식 검증
  const created = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      type: "PT",
      mode: s.mode,
      candidatePassageIds: [passage.id],
      passageId: passage.id,
      status: "ANSWERING",
      answerDeadline: s.mode === "REAL" ? new Date(Date.now() + ANSWER_MS) : null,
    },
  });
  redirect(`/pt/${created.id}`);
}
