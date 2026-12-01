import { z } from "zod";
import { getVisiblePassage } from "@/features/content/queries";
import { loadOwnedSession } from "@/features/practice/session";
import { ASSIST_VERSION, HINT_SYSTEM, RECOMMEND_SYSTEM, assistPrompt, passageBlock } from "@/features/pt/prompts";
import { llmCaller } from "@/lib/auth";
import { readSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { LlmError, llmErrorMessage, streamText, wrapUserInput } from "@/lib/llm";

const bodySchema = z.object({
  kind: z.enum(["HINT", "RECOMMEND"]),
  turnId: z.string().nullable(),
  draft: z.string().max(2000).optional(),
});

const text = (status: number, body: string) =>
  new Response(body, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

/**
 * F-PT-07·08, F-ES-04 힌트·추천 답변 (스트리밍)
 * 같은 질문·같은 종류는 한 번만 만들고 저장 → 다시 열면 저장된 것을 보여 줌
 */
export async function POST(req: Request, ctx: RouteContext<"/api/practice/[id]/assist">) {
  const user = await readSessionUser();
  if (!user) return text(401, "로그인이 필요해요.");
  const { id } = await ctx.params;

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return text(400, "잘못된 요청이에요.");
  const { kind, turnId, draft } = parsed.data;

  const s = await loadOwnedSession(user.id, id);
  if (!s || s.status === "COMPLETED" || s.status === "ABANDONED") return text(409, "끝난 연습에서는 도움을 받을 수 없어요.");

  const existing = s.assists.find((a) => a.kind === kind && a.turnId === turnId);
  if (existing) return text(200, existing.content);

  // 어떤 질문에 대한 도움인지
  let question: string | undefined;
  if (turnId) {
    const turn = s.turns.find((t) => t.id === turnId && t.role === "INTERVIEWER");
    if (!turn) return text(400, "질문을 찾을 수 없어요.");
    question = turn.content;
  } else if (!(s.type === "PT" && s.status === "ANSWERING")) {
    return text(400, "지금은 도움을 받을 수 없어요.");
  }

  // 맥락: PT는 지문 + (있으면) 발표 내용, 에세이는 에세이
  let context = "";
  if (s.type === "PT" && s.passageId) {
    const passage = await getVisiblePassage(user.id, s.passageId);
    if (!passage) return text(404, "지문을 찾을 수 없어요.");
    const answer = s.turns.find((t) => t.order === 0 && t.role === "USER")?.content;
    context = passageBlock(passage) + (answer ? `\n\n${wrapUserInput("answer", answer)}` : "");
  } else if (s.type === "ESSAY") {
    const essay = s.essaySnapshot as { question?: string; answer?: string } | null;
    context = `<essay_question>${essay?.question ?? ""}</essay_question>\n${wrapUserInput("essay", essay?.answer ?? "")}`;
  }

  let stream: AsyncGenerator<string>;
  try {
    stream = await streamText(llmCaller(user), kind, {
      system: kind === "HINT" ? HINT_SYSTEM : RECOMMEND_SYSTEM,
      prompt: assistPrompt({ context, question, draft }),
      temperature: kind === "HINT" ? 0.4 : 0.5,
    });
  } catch (err) {
    return text(err instanceof LlmError && err.code === "daily_limit" ? 429 : 503, err instanceof LlmError ? llmErrorMessage(err.code) : "잠시 후 다시 시도해 주세요.");
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let full = "";
      try {
        for await (const chunk of stream) {
          full += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
        if (full.trim()) {
          await prisma.$transaction([
            prisma.assist.create({ data: { sessionId: s.id, turnId, kind, content: full, promptVersion: ASSIST_VERSION } }),
            prisma.practiceSession.update({
              where: { id: s.id },
              data: kind === "HINT" ? { usedHint: true } : { usedRecommend: true },
            }),
          ]);
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
