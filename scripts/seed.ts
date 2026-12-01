/**
 * content/ JSON → DB 반영 (F-CNT-01)
 *
 *   pnpm db:seed            검수된 콘텐츠(content/cards, content/passages)만 반영
 *   pnpm db:seed --drafts   + content/drafts 의 초안을 "검수 전"으로 함께 반영 (개발·미리보기용)
 *
 * - 키워드: 항상 덮어씀
 * - 카드: 검수본은 reviewed=true, 초안은 검수본이 없을 때만 reviewed=false
 * - 지문: 검수본은 SHARED + reviewed=true, 초안은 SHARED + reviewed=false
 *         (화면에서는 SHOW_DRAFT_CONTENT=1 일 때만 검수 전 콘텐츠를 보여 줌)
 * - content/ 에서 사라진 스크립트 지문은 지우지 않고 HIDDEN (연습 기록이 참조하므로)
 */
import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import {
  KeywordCardFileSchema,
  KeywordListFileSchema,
  PassageFileSchema,
} from "../features/content/schemas";

const ROOT = path.join(process.cwd(), "content");
const withDrafts = process.argv.includes("--drafts");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL }),
});

async function readJsonDir<T>(dir: string, parse: (v: unknown, file: string) => T): Promise<T[]> {
  let files: string[] = [];
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  const out: T[] = [];
  for (const f of files) {
    const full = path.join(dir, f);
    out.push(parse(JSON.parse(await readFile(full, "utf8")), full));
  }
  return out;
}

function parseOrThrow<T>(schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false; error: { message: string } } }) {
  return (v: unknown, file: string) => {
    const r = schema.safeParse(v);
    if (!r.success) throw new Error(`${file}: ${r.error.message}`);
    return r.data;
  };
}

async function main() {
  const keywords = KeywordListFileSchema.parse(JSON.parse(await readFile(path.join(ROOT, "keywords.json"), "utf8")));
  const keywordIds = new Set(keywords.map((k) => k.id));

  for (const [i, k] of keywords.entries()) {
    const data = { name: k.name, tier: k.tier, relatedKeywords: k.relatedKeywords, socialIssues: k.socialIssues, sortOrder: i };
    await prisma.keyword.upsert({ where: { id: k.id }, create: { id: k.id, ...data }, update: data });
  }
  console.log(`키워드 ${keywords.length}개`);

  const cardParse = parseOrThrow(KeywordCardFileSchema);
  const reviewedCards = await readJsonDir(path.join(ROOT, "cards"), cardParse);
  const draftCards = withDrafts ? await readJsonDir(path.join(ROOT, "drafts", "cards"), cardParse) : [];
  const reviewedCardIds = new Set(reviewedCards.map((c) => c.keywordId));

  for (const c of reviewedCards) {
    if (!keywordIds.has(c.keywordId)) throw new Error(`알 수 없는 키워드: ${c.keywordId}`);
    await prisma.keywordCard.upsert({
      where: { keywordId: c.keywordId },
      create: { keywordId: c.keywordId, content: c.content, reviewed: true },
      update: { content: c.content, reviewed: true },
    });
  }
  for (const c of draftCards) {
    if (reviewedCardIds.has(c.keywordId) || !keywordIds.has(c.keywordId)) continue;
    await prisma.keywordCard.upsert({
      where: { keywordId: c.keywordId },
      create: { keywordId: c.keywordId, content: c.content, reviewed: false },
      update: { content: c.content, reviewed: false },
    });
  }
  console.log(`카드: 검수 ${reviewedCards.length}개, 초안 ${draftCards.length}개`);

  const passageParse = parseOrThrow(PassageFileSchema);
  const reviewed = await readJsonDir(path.join(ROOT, "passages"), passageParse);
  const drafts = withDrafts ? await readJsonDir(path.join(ROOT, "drafts", "passages"), passageParse) : [];
  const reviewedIds = new Set(reviewed.map((p) => p.id));
  const all = [
    ...reviewed.map((p) => ({ ...p, reviewed: true })),
    ...drafts.filter((p) => !reviewedIds.has(p.id)).map((p) => ({ ...p, reviewed: false })),
  ];

  for (const p of all) {
    for (const k of p.keywordIds) if (!keywordIds.has(k)) throw new Error(`${p.id}: 알 수 없는 키워드 ${k}`);
    const data = {
      title: p.title,
      body: p.body,
      questionSheet: p.questionSheet,
      source: "SCRIPT" as const,
      visibility: "SHARED" as const,
      reviewed: p.reviewed,
    };
    await prisma.passage.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
    await prisma.passageKeyword.deleteMany({ where: { passageId: p.id } });
    await prisma.passageKeyword.createMany({ data: p.keywordIds.map((keywordId) => ({ passageId: p.id, keywordId })) });
  }

  const keep = all.map((p) => p.id);
  const hidden = await prisma.passage.updateMany({
    where: { source: "SCRIPT", id: { notIn: keep }, visibility: { not: "HIDDEN" } },
    data: { visibility: "HIDDEN" },
  });
  console.log(`지문: 검수 ${reviewed.length}개, 초안 ${all.length - reviewed.length}개, 숨김 처리 ${hidden.count}개`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
