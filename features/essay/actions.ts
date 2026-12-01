"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/features/account/schemas";
import { toFieldErrors } from "@/features/account/schemas";
import { type ActionResult, loadOwnedSession, nextOrder } from "@/features/practice/session";
import { SummarySchema } from "@/features/pt/schemas";
import { llmCaller, requireUser, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateJson, LlmError, llmErrorMessage } from "@/lib/llm";
import {
  ESSAY_QUESTION_VERSION,
  ESSAY_SUMMARY_SYSTEM,
  ESSAY_SUMMARY_VERSION,
  ESSAY_SYSTEM,
  type EssayChat,
  EssayQuestionSchema,
  FIRST_QUESTION,
  MAX_ESSAY_QUESTIONS,
  essayQuestionPrompt,
  essaySummaryPrompt,
} from "./prompts";

const essaySchema = z.object({
  question: z.string().trim().min(1, "문항을 입력해 주세요.").max(500, "문항은 500자 이하로 입력해 주세요."),
  answer: z.string().trim().min(1, "답변을 입력해 주세요.").max(3000, "답변은 3,000자 이하로 입력해 주세요."),
});

function fail(err: unknown): ActionResult {
  if (err instanceof LlmError) return { ok: false, error: llmErrorMessage(err.code) };
  console.error(err);
  return { ok: false, error: "처리하지 못했어요. 잠시 후 다시 시도해 주세요." };
}

// ───────────── F-ES-01 에세이 관리 ─────────────

export async function saveEssay(essayId: string | null, _: FormState | undefined, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = essaySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values: Object.fromEntries(formData) as Record<string, string> };
  if (essayId) {
    const r = await prisma.essay.updateMany({ where: { id: essayId, userId: user.id }, data: parsed.data });
    if (!r.count) return { message: "에세이를 찾을 수 없어요." };
  } else {
    await prisma.essay.create({ data: { ...parsed.data, userId: user.id } });
  }
  redirect("/essays");
}

export async function deleteEssay(essayId: string) {
  const user = await requireUser();
  await prisma.essay.deleteMany({ where: { id: essayId, userId: user.id } });
  redirect("/essays");
}

// ───────────── F-ES-02 면접 시작 ─────────────

export async function startEssayInterview(essayId: string) {
  const user = await requireUser();
  const essay = await prisma.essay.findFirst({ where: { id: essayId, userId: user.id } });
  if (!essay) redirect("/essays");
  const s = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      type: "ESSAY",
      mode: "PRACTICE",
      status: "FOLLOW_UP",
      essayId: essay.id,
      essaySnapshot: { question: essay.question, answer: essay.answer },
      turns: { create: { order: 0, role: "INTERVIEWER", content: FIRST_QUESTION, stage: "BANK", promptVersion: ESSAY_QUESTION_VERSION } },
    },
  });
  redirect(`/essay/${s.id}`);
}

// ───────────── F-ES-03 면접 대화 ─────────────

async function context(userId: string, sessionId: string) {
  const s = await loadOwnedSession(userId, sessionId);
  if (!s || s.type !== "ESSAY") return null;
  const essay = s.essaySnapshot as { question: string; answer: string };
  const chat: EssayChat[] = s.turns.map((t) => ({ role: t.role, content: t.content, stage: t.stage }));
  return { s, essay, chat };
}

async function askNext(user: SessionUser, sessionId: string): Promise<ActionResult> {
  const ctx = await context(user.id, sessionId);
  if (!ctx) return { ok: false, error: "면접을 찾을 수 없어요." };
  const { s, essay, chat } = ctx;
  const asked = chat.filter((c) => c.role === "INTERVIEWER").length;
  if (asked >= MAX_ESSAY_QUESTIONS) return complete(user, sessionId);
  try {
    const q = await generateJson(llmCaller(user), "ESSAY_QUESTION", {
      system: ESSAY_SYSTEM,
      prompt: essayQuestionPrompt(essay, chat, asked),
      schema: EssayQuestionSchema,
      temperature: 0.6,
    });
    await prisma.turn.create({
      data: {
        sessionId: s.id,
        order: nextOrder(s.turns),
        role: "INTERVIEWER",
        content: q.question,
        feedback: q.feedback ? { text: q.feedback } : undefined,
        stage: q.source,
        promptVersion: ESSAY_QUESTION_VERSION,
      },
    });
    refresh();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

export async function replyEssay(sessionId: string, text?: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "ESSAY" || s.status !== "FOLLOW_UP") return { ok: false, error: "진행 중인 면접이 없어요." };
  const last = s.turns.at(-1);
  if (text !== undefined) {
    const reply = text.slice(0, 2000).trim();
    if (!reply) return { ok: false, error: "답변을 입력해 주세요." };
    if (last?.role !== "INTERVIEWER") return { ok: false, error: "이미 답변했어요. 다음 질문을 기다려 주세요." };
    await prisma.turn.create({ data: { sessionId: s.id, order: nextOrder(s.turns), role: "USER", content: reply } });
  } else if (last?.role !== "USER") {
    return { ok: true };
  }
  return askNext(user, sessionId);
}

// ───────────── F-ES-05 종합 피드백 ─────────────

async function complete(user: SessionUser, sessionId: string): Promise<ActionResult> {
  const ctx = await context(user.id, sessionId);
  if (!ctx) return { ok: false, error: "면접을 찾을 수 없어요." };
  const { s, essay, chat } = ctx;
  try {
    const sum = await generateJson(llmCaller(user), "SUMMARY", {
      system: ESSAY_SUMMARY_SYSTEM,
      prompt: essaySummaryPrompt(essay, chat),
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
          promptVersion: ESSAY_SUMMARY_VERSION,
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

export async function endEssayInterview(sessionId: string): Promise<ActionResult> {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "ESSAY" || s.status !== "FOLLOW_UP") return { ok: false, error: "종료할 수 없는 상태예요." };
  return complete(user, sessionId);
}

/** F-HIS-03 다시 풀기: 같은 에세이(당시 스냅샷)로 새 면접 */
export async function retryEssay(sessionId: string) {
  const user = await requireUser();
  const s = await loadOwnedSession(user.id, sessionId);
  if (!s || s.type !== "ESSAY") redirect("/history");
  const created = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      type: "ESSAY",
      mode: "PRACTICE",
      status: "FOLLOW_UP",
      essayId: s.essayId,
      essaySnapshot: s.essaySnapshot ?? undefined,
      turns: { create: { order: 0, role: "INTERVIEWER", content: FIRST_QUESTION, stage: "BANK", promptVersion: ESSAY_QUESTION_VERSION } },
    },
  });
  redirect(`/essay/${created.id}`);
}
