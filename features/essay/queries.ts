import "server-only";
import { loadOwnedSession } from "@/features/practice/session";
import { SummarySchema, type Summary } from "@/features/pt/schemas";
import { prisma } from "@/lib/db";

export async function listEssays(userId: string) {
  return prisma.essay.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } });
}

export async function getEssay(userId: string, id: string) {
  return prisma.essay.findFirst({ where: { id, userId } });
}

export type EssaySessionView = {
  id: string;
  status: string;
  essay: { question: string; answer: string };
  turns: { id: string; role: "INTERVIEWER" | "USER"; content: string; feedback: string | null }[];
  assists: { turnId: string | null; kind: "HINT" | "RECOMMEND"; content: string }[];
  summary: Summary | null;
  essayId: string | null;
};

export async function getEssaySession(userId: string, sessionId: string): Promise<EssaySessionView | null> {
  const s = await loadOwnedSession(userId, sessionId);
  if (!s || s.type !== "ESSAY") return null;
  const snap = (s.essaySnapshot ?? {}) as { question?: string; answer?: string };
  const sumRow = s.evaluations.find((e) => e.kind === "SUMMARY");
  return {
    id: s.id,
    status: s.status,
    essay: { question: snap.question ?? "", answer: snap.answer ?? "" },
    turns: s.turns.map((t) => ({ id: t.id, role: t.role, content: t.content, feedback: (t.feedback as { text?: string } | null)?.text ?? null })),
    assists: s.assists.map((a) => ({ turnId: a.turnId, kind: a.kind, content: a.content })),
    summary: sumRow
      ? (SummarySchema.safeParse({ summary: sumRow.summary, strengths: sumRow.strengths, improvements: sumRow.improvements, nextPrep: sumRow.expectedQuestions }).data ?? null)
      : null,
    essayId: s.essayId,
  };
}
