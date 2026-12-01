import "server-only";
import type { LlmCallType } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { COUNTED_CALLS, getDailyUsage } from "@/lib/limits/daily";
import { checkRateLimit } from "@/lib/limits/ratelimit";
import { generateJsonCore, streamTextCore, type JsonRequest, type LlmUsage } from "./core";
import { LlmError } from "./errors";

export { wrapUserInput } from "./core";
export { LlmError, llmErrorMessage } from "./errors";

const cfg = () => ({ apiKey: env.geminiApiKey, models: [env.geminiModel, env.geminiFallbackModel] });

export type LlmCaller = { userId: string; isAdmin: boolean };

/** 호출 전 검사: 분당 제한 + 하루 한도 (F-BASE-01, 02) */
async function guard(caller: LlmCaller, callType: LlmCallType) {
  if (!(await checkRateLimit("llm", caller.userId))) throw new LlmError("rate_limited");
  if (COUNTED_CALLS.includes(callType)) {
    const { remaining } = await getDailyUsage(caller.userId, caller.isAdmin);
    if (remaining !== null && remaining <= 0) throw new LlmError("daily_limit");
  }
}

async function log(caller: LlmCaller, callType: LlmCallType, success: boolean, usage?: LlmUsage) {
  await prisma.usageLog.create({
    data: {
      userId: caller.userId,
      callType,
      model: usage?.model ?? env.geminiModel,
      inputTokens: usage?.inputTokens,
      outputTokens: usage?.outputTokens,
      success,
    },
  });
}

/** JSON 응답 호출. 실패한 호출은 success=false로 기록되어 한도에서 차감되지 않음 (F-BASE-03) */
export async function generateJson<T>(caller: LlmCaller, callType: LlmCallType, req: JsonRequest<T>): Promise<T> {
  await guard(caller, callType);
  try {
    const { data, usage } = await generateJsonCore(cfg(), req);
    await log(caller, callType, true, usage);
    return data;
  } catch (err) {
    await log(caller, callType, false);
    throw err;
  }
}

/** 텍스트 스트리밍 호출 (추천 답변·힌트). 검사는 스트림 시작 전에 끝난다 */
export async function streamText(
  caller: LlmCaller,
  callType: LlmCallType,
  req: { system: string; prompt: string; temperature?: number }
): Promise<AsyncGenerator<string>> {
  await guard(caller, callType);
  async function* run() {
    let usage: LlmUsage | undefined;
    try {
      yield* streamTextCore(cfg(), req, (u) => (usage = u));
      await log(caller, callType, true, usage);
    } catch (err) {
      await log(caller, callType, false);
      throw err;
    }
  }
  return run();
}
