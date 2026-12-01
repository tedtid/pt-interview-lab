"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const memoSchema = z.string().max(2000);

/** F-KW-03 학습 메모 (자동 저장) */
export async function saveKeywordMemo(keywordId: string, memo: string) {
  const user = await requireUser();
  const value = memoSchema.parse(memo);
  await prisma.keywordNote.upsert({
    where: { userId_keywordId: { userId: user.id, keywordId } },
    create: { userId: user.id, keywordId, memo: value },
    update: { memo: value },
  });
  return { ok: true };
}

/** F-KW-04 학습 체크 */
export async function setKeywordStudied(keywordId: string, studied: boolean) {
  const user = await requireUser();
  await prisma.keywordNote.upsert({
    where: { userId_keywordId: { userId: user.id, keywordId } },
    create: { userId: user.id, keywordId, studied },
    update: { studied },
  });
  return { ok: true };
}
