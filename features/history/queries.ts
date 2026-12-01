import "server-only";
import { ABANDON_AFTER_MS } from "@/features/practice/session";
import { prisma } from "@/lib/db";

export type HistoryRow = {
  id: string;
  type: "PT" | "ESSAY";
  mode: "REAL" | "PRACTICE";
  status: string;
  startedAt: Date;
  title: string;
  totalScore: number | null;
  replies: number;
  usedHint: boolean;
  usedRecommend: boolean;
  inProgress: boolean;
};

/** 오래된 미완료 세션을 ABANDONED로 정리 (MVP 설계 2.3) */
async function closeStale(userId: string) {
  await prisma.practiceSession.updateMany({
    where: {
      userId,
      status: { notIn: ["COMPLETED", "ABANDONED"] },
      updatedAt: { lt: new Date(Date.now() - ABANDON_AFTER_MS) },
    },
    data: { status: "ABANDONED" },
  });
}

/** F-HIS-01 세션 목록 (최신순) */
export async function listHistory(userId: string, take = 100): Promise<HistoryRow[]> {
  await closeStale(userId);
  const rows = await prisma.practiceSession.findMany({
    where: { userId },
    orderBy: { startedAt: "desc" },
    take,
    include: {
      passage: { select: { title: true } },
      _count: { select: { turns: { where: { role: "USER" } } } },
    },
  });
  return rows.map((r) => {
    const essay = r.essaySnapshot as { question?: string } | null;
    return {
      id: r.id,
      type: r.type,
      mode: r.mode,
      status: r.status,
      startedAt: r.startedAt,
      title: r.type === "PT" ? (r.passage?.title ?? "지문 고르는 중") : (essay?.question ?? "에세이 면접"),
      totalScore: r.totalScore,
      replies: r._count.turns,
      usedHint: r.usedHint,
      usedRecommend: r.usedRecommend,
      inProgress: r.status !== "COMPLETED" && r.status !== "ABANDONED",
    };
  });
}

export function sessionHref(row: Pick<HistoryRow, "id" | "type" | "inProgress">) {
  if (row.inProgress) return row.type === "PT" ? `/pt/${row.id}` : `/essay/${row.id}`;
  return `/history/${row.id}`;
}
