import "server-only";
import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { KeywordCardContentSchema, QuestionSheetSchema } from "./schemas";

/** 공개된 공유 콘텐츠 조건: 검수본, 또는 개발·미리보기에서 SHOW_DRAFT_CONTENT=1이면 초안도 (F-CNT-01) */
const reviewedFilter = () => (env.showDraftContent ? {} : { reviewed: true });

export async function listKeywords() {
  return prisma.keyword.findMany({ orderBy: [{ tier: "asc" }, { sortOrder: "asc" }] });
}

export async function getKeywordWithCard(id: string) {
  const keyword = await prisma.keyword.findUnique({ where: { id }, include: { card: true } });
  if (!keyword) return null;
  const card =
    keyword.card && (keyword.card.reviewed || env.showDraftContent)
      ? { content: KeywordCardContentSchema.parse(keyword.card.content), reviewed: keyword.card.reviewed }
      : null;
  return { keyword, card };
}

/** 사용자가 볼 수 있는 지문: 공유(검수 조건) + 본인 개인 지문 (F-CNT-03, 04) */
export function visiblePassageWhere(userId: string): Prisma.PassageWhereInput {
  return {
    OR: [
      { visibility: "SHARED", ...reviewedFilter() },
      { visibility: "PRIVATE", ownerId: userId },
    ],
  };
}

export async function getVisiblePassage(userId: string, passageId: string) {
  const p = await prisma.passage.findFirst({
    where: { id: passageId, ...visiblePassageWhere(userId) },
    include: { keywords: { include: { keyword: true } } },
  });
  return p ? toPassageView(p) : null;
}

export type PassageView = {
  id: string;
  title: string;
  paragraphs: string[];
  conditions: string[];
  sheetKeywords: string[];
  keywordIds: string[];
  keywordNames: string[];
  isPrivate: boolean;
  reviewed: boolean;
};

export function toPassageView(p: {
  id: string;
  title: string;
  body: string;
  questionSheet: unknown;
  visibility: string;
  reviewed: boolean;
  keywords: { keyword: { id: string; name: string } }[];
}): PassageView {
  const sheet = QuestionSheetSchema.parse(p.questionSheet);
  return {
    id: p.id,
    title: p.title,
    paragraphs: p.body.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
    conditions: sheet.conditions,
    sheetKeywords: sheet.keywords,
    keywordIds: p.keywords.map((k) => k.keyword.id),
    keywordNames: p.keywords.map((k) => k.keyword.name),
    isPrivate: p.visibility === "PRIVATE",
    reviewed: p.reviewed,
  };
}
