import "server-only";
import { prisma } from "@/lib/db";

/** 24시간 동안 진행이 없으면 ABANDONED (MVP 설계 2.3) */
export const ABANDON_AFTER_MS = 24 * 60 * 60 * 1000;

export function isStale(s: { status: string; updatedAt: Date }) {
  return s.status !== "COMPLETED" && s.status !== "ABANDONED" && Date.now() - s.updatedAt.getTime() > ABANDON_AFTER_MS;
}

/** 본인 세션만 (F-CNT-04, F-ACC-06). 오래된 미완료 세션은 읽을 때 ABANDONED로 정리 */
export async function loadOwnedSession(userId: string, sessionId: string) {
  const s = await prisma.practiceSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      turns: { orderBy: { order: "asc" } },
      assists: { orderBy: { createdAt: "asc" } },
      evaluations: { orderBy: { createdAt: "asc" } },
    },
  });
  if (s && isStale(s)) {
    await prisma.practiceSession.update({ where: { id: s.id }, data: { status: "ABANDONED" } });
    s.status = "ABANDONED";
  }
  return s;
}

export type OwnedSession = NonNullable<Awaited<ReturnType<typeof loadOwnedSession>>>;

export type ActionResult = { ok: true } | { ok: false; error: string };

export function nextOrder(turns: { order: number }[]) {
  return turns.length ? Math.max(...turns.map((t) => t.order)) + 1 : 0;
}
