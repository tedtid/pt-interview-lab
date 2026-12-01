/**
 * 콘텐츠 초안 일괄 생성 (F-CNT-02) → content/drafts/ (운영자가 검수 후 content/ 로 옮김)
 *
 *   pnpm content:generate                 S급: 카드 + 키워드당 지문 5개
 *   pnpm content:generate --tier A --per 3
 *   pnpm content:generate --only cards    (또는 passages)
 *
 * 이미 있는 파일은 건너뛰므로 중간에 멈춰도 다시 실행하면 이어서 만든다.
 * Gemini 무료 등급 분당 15회 → 호출 사이 4.5초 대기.
 */
import "dotenv/config";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { generateJsonCore } from "../lib/llm/core";
import {
  CARD_SYSTEM,
  CardResponseSchema,
  PASSAGE_SYSTEM,
  PassageResponseSchema,
  cardPrompt,
  passagePrompt,
  toQuestionSheet,
} from "../features/content/prompts";
import { KeywordListFileSchema, PassageFileSchema } from "../features/content/schemas";

const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const tier = (arg("tier") ?? "S") as "S" | "A" | "B";
const per = Number(arg("per") ?? 5);
const only = arg("only");

const ROOT = path.join(process.cwd(), "content");
const cfg = {
  apiKey: process.env.GEMINI_API_KEY ?? "",
  models: [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite"],
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const exists = (p: string) => stat(p).then(() => true, () => false);

async function main() {
  const keywords = KeywordListFileSchema.parse(JSON.parse(await readFile(path.join(ROOT, "keywords.json"), "utf8"))).filter(
    (k) => k.tier === tier
  );
  const cardDir = path.join(ROOT, "drafts", "cards");
  const passageDir = path.join(ROOT, "drafts", "passages");
  await mkdir(cardDir, { recursive: true });
  await mkdir(passageDir, { recursive: true });

  let made = 0;
  let failed = 0;

  for (const k of keywords) {
    if (only !== "passages") {
      const file = path.join(cardDir, `${k.id}.json`);
      if (!(await exists(file))) {
        try {
          const { data } = await generateJsonCore(cfg, { system: CARD_SYSTEM, prompt: cardPrompt(k), schema: CardResponseSchema, temperature: 0.3 });
          await writeFile(file, JSON.stringify({ keywordId: k.id, content: data }, null, 2) + "\n");
          console.log(`카드 ✓ ${k.id}`);
          made++;
        } catch (e) {
          console.warn(`카드 ✗ ${k.id}: ${(e as Error).message.slice(0, 120)}`);
          failed++;
        }
        await sleep(4500);
      }
    }

    if (only !== "cards") {
      // 지문마다 다른 사회 문제에 초점을 맞춰 다양하게
      const angles = [...k.socialIssues, ...k.relatedKeywords.map((r) => `${r}와(과) 연결된 문제`)];
      for (let i = 1; i <= per; i++) {
        const id = `${k.id}-${i}`;
        const file = path.join(passageDir, `${id}.json`);
        if (await exists(file)) continue;
        try {
          const { data } = await generateJsonCore(cfg, {
            system: PASSAGE_SYSTEM,
            prompt: passagePrompt(k, angles[(i - 1) % angles.length]),
            schema: PassageResponseSchema,
            temperature: 0.8,
          });
          const passage = PassageFileSchema.parse({
            id,
            title: data.title,
            body: data.body.trim(),
            keywordIds: [k.id],
            questionSheet: toQuestionSheet(data),
          });
          await writeFile(file, JSON.stringify(passage, null, 2) + "\n");
          console.log(`지문 ✓ ${id}`);
          made++;
        } catch (e) {
          console.warn(`지문 ✗ ${id}: ${(e as Error).message.slice(0, 120)}`);
          failed++;
        }
        await sleep(4500);
      }
    }
  }
  console.log(`완료: 새로 만든 것 ${made}개, 실패 ${failed}개 (실패한 것은 다시 실행하면 이어서 만듦)`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
