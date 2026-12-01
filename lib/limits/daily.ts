import "server-only";
import type { LlmCallType } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { startOfTodayKst } from "@/lib/time";

/** 하루 한도에서 차감하는 호출 종류 (MVP 설계 4장). 종합 피드백은 세션 마무리라 차감하지 않음 */
export const COUNTED_CALLS: readonly LlmCallType[] = [
  "PASSAGE_GENERATE",
  "PT_EVALUATE",
  "PT_FOLLOW_UP",
  "ESSAY_QUESTION",
  "HINT",
  "RECOMMEND",
];

export type DailyUsage = { used: number; limit: number | null; remaining: number | null };

/** 오늘 사용량. 한도가 설정되지 않았으면 limit·remaining은 null (무제한, F-BASE-01) */
export async function getDailyUsage(userId: string, isAdmin: boolean): Promise<DailyUsage> {
  const limit = isAdmin ? null : env.dailyLlmLimit;
  if (limit === null) return { used: 0, limit: null, remaining: null };
  const used = await prisma.usageLog.count({
    where: {
      userId,
      success: true,
      callType: { in: [...COUNTED_CALLS] },
      createdAt: { gte: startOfTodayKst() },
    },
  });
  return { used, limit, remaining: Math.max(0, limit - used) };
}
