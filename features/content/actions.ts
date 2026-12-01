"use server";

import { redirect } from "next/navigation";
import { type PassageView, toPassageView } from "@/features/content/queries";
import { llmCaller, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { generateJson, LlmError, llmErrorMessage } from "@/lib/llm";
import { PASSAGE_PROMPT_VERSION, PASSAGE_SYSTEM, PassageResponseSchema, passagePrompt, toQuestionSheet } from "./prompts";

export type GenerateResult = { ok: true; passage: PassageView } | { ok: false; error: string };

/** F-PT-10 새 지문 생성 → 만든 사람만 보는 개인 지문 (F-CNT-03) */
export async function generatePersonalPassage(keywordId: string): Promise<GenerateResult> {
  const user = await requireUser();
  const k = await prisma.keyword.findUnique({ where: { id: keywordId } });
  if (!k) return { ok: false, error: "키워드를 골라 주세요." };

  try {
    const r = await generateJson(llmCaller(user), "PASSAGE_GENERATE", {
      system: PASSAGE_SYSTEM,
      prompt: passagePrompt(k),
      schema: PassageResponseSchema,
      temperature: 0.8,
    });
    const p = await prisma.passage.create({
      data: {
        title: r.title,
        body: r.body.trim(),
        questionSheet: toQuestionSheet(r),
        source: "USER",
        visibility: "PRIVATE",
        ownerId: user.id,
        promptVersion: PASSAGE_PROMPT_VERSION,
        keywords: { create: { keywordId: k.id } },
      },
      include: { keywords: { include: { keyword: true } } },
    });
    return { ok: true, passage: toPassageView(p) };
  } catch (err) {
    if (err instanceof LlmError) return { ok: false, error: llmErrorMessage(err.code) };
    console.error(err);
    return { ok: false, error: "지문을 만들지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}

/** 만든 지문으로 바로 연습 */
export async function practiceWithPassage(passageId: string, mode: "REAL" | "PRACTICE") {
  const user = await requireUser();
  const p = await prisma.passage.findFirst({ where: { id: passageId, ownerId: user.id, visibility: "PRIVATE" } });
  if (!p) redirect("/pt/passages/new");
  const s = await prisma.practiceSession.create({
    data: {
      userId: user.id,
      type: "PT",
      mode,
      candidatePassageIds: [p.id],
      passageId: p.id,
      status: "ANSWERING",
      answerDeadline: mode === "REAL" ? new Date(Date.now() + 20 * 60 * 1000) : null,
    },
  });
  redirect(`/pt/${s.id}`);
}
