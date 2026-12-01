import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "@/lib/env";

/**
 * 분당 요청 제한 (F-BASE-02). Upstash 설정이 없으면(로컬 개발) 제한 없이 통과.
 * 운영·미리보기가 같은 Redis를 쓰므로 키에 환경 이름을 붙인다.
 */
const redis = env.redisUrl && env.redisToken ? new Redis({ url: env.redisUrl, token: env.redisToken }) : null;

function limiter(name: string, tokens: number, window: `${number} ${"s" | "m" | "h"}`) {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(tokens, window),
    prefix: `rl:${env.envName}:${name}`,
  });
}

const limiters = {
  /** 가입: 같은 IP에서 1시간에 5개 */
  signup: limiter("signup", 5, "1 h"),
  /** 로그인 시도: 같은 IP에서 10분에 10회 */
  login: limiter("login", 10, "10 m"),
  /** LLM 기능: 사용자당 1분에 10회 (Gemini 무료 분당 15회를 여럿이 나눠 씀) */
  llm: limiter("llm", 10, "1 m"),
};

export type LimitName = keyof typeof limiters;

/** true면 허용 */
export async function checkRateLimit(name: LimitName, key: string): Promise<boolean> {
  const l = limiters[name];
  if (!l) return true;
  try {
    const { success } = await l.limit(key);
    return success;
  } catch {
    // Redis 장애로 서비스 전체가 막히지 않게 통과
    return true;
  }
}
