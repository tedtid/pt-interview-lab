import "server-only";
import { getVisiblePassage, toPassageView, visiblePassageWhere, type PassageView } from "@/features/content/queries";
import { loadOwnedSession } from "@/features/practice/session";
import { prisma } from "@/lib/db";
import { PtEvaluationSchema, SummarySchema, totalScore, type PtEvaluation, type Summary } from "./schemas";

export type PtTurnView = { id: string; order: number; role: "INTERVIEWER" | "USER"; content: string; feedback: string | null };
export type AssistView = { id: string; turnId: string | null; kind: "HINT" | "RECOMMEND"; content: string };

export type PtSessionView = {
  id: string;
  status: "CREATED" | "ANSWERING" | "EVALUATED" | "FOLLOW_UP" | "COMPLETED" | "ABANDONED";
  mode: "REAL" | "PRACTICE";
  candidates: PassageView[];
  passage: PassageView | null;
  draftAnswer: string;
  choiceDeadline: string | null;
  answerDeadline: string | null;
  answer: string | null;
  evaluation: (PtEvaluation & { total: number }) | null;
  turns: PtTurnView[]; // 꼬리 질문 대화 (발표 답변 제외)
  assists: AssistView[];
  summary: Summary | null;
  usedHint: boolean;
  usedRecommend: boolean;
};

export async function getPtSession(userId: string, sessionId: string): Promise<PtSessionView | null> {
  const s = await loadOwnedSession(userId, sessionId);
  if (!s || s.type !== "PT") return null;

  const candidates =
    s.status === "CREATED"
      ? (
          await prisma.passage.findMany({
            where: { id: { in: s.candidatePassageIds }, ...visiblePassageWhere(userId) },
            include: { keywords: { include: { keyword: true } } },
          })
        )
          .map(toPassageView)
          .sort((a, b) => s.candidatePassageIds.indexOf(a.id) - s.candidatePassageIds.indexOf(b.id))
      : [];

  const passage = s.passageId ? await getVisiblePassage(userId, s.passageId) : null;
  const answerTurn = s.turns.find((t) => t.order === 0 && t.role === "USER");
  const evalRow = s.evaluations.find((e) => e.kind === "PT_ANSWER");
  const summaryRow = s.evaluations.find((e) => e.kind === "SUMMARY");

  let evaluation: PtSessionView["evaluation"] = null;
  if (evalRow) {
    const parsed = PtEvaluationSchema.safeParse({
      items: evalRow.scores,
      strengths: evalRow.strengths,
      improvements: evalRow.improvements,
      expectedQuestions: evalRow.expectedQuestions,
      factIssues: evalRow.factIssues,
      summary: evalRow.summary,
    });
    if (parsed.success) evaluation = { ...parsed.data, total: totalScore(parsed.data) };
  }

  const summary = summaryRow
    ? SummarySchema.safeParse({
        summary: summaryRow.summary,
        strengths: summaryRow.strengths,
        improvements: summaryRow.improvements,
        nextPrep: summaryRow.expectedQuestions,
      }).data ?? null
    : null;

  return {
    id: s.id,
    status: s.status,
    mode: s.mode,
    candidates,
    passage,
    draftAnswer: s.draftAnswer ?? "",
    choiceDeadline: s.choiceDeadline?.toISOString() ?? null,
    answerDeadline: s.answerDeadline?.toISOString() ?? null,
    answer: answerTurn?.content ?? null,
    evaluation,
    turns: s.turns
      .filter((t) => t !== answerTurn)
      .map((t) => ({ id: t.id, order: t.order, role: t.role, content: t.content, feedback: (t.feedback as { text?: string } | null)?.text ?? null })),
    assists: s.assists.map((a) => ({ id: a.id, turnId: a.turnId, kind: a.kind, content: a.content })),
    summary,
    usedHint: s.usedHint,
    usedRecommend: s.usedRecommend,
  };
}
