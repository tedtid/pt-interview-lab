import "server-only";

/** 서버 전용 설정값. 값이 없으면 기본값으로 동작한다. */
export const env = {
  geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  /** 기본 모델 (기획서 5.2): 무료 등급 하루 500회 */
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  /** 503 등 일시 오류 시 전환할 예비 모델 */
  geminiFallbackModel: process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite",
  /** 계정당 하루 LLM 사용 한도 (F-BASE-01). 비어 있으면 무제한 */
  dailyLlmLimit: process.env.DAILY_LLM_LIMIT ? Number(process.env.DAILY_LLM_LIMIT) : null,
  /** Upstash (Vercel 연동 이름) */
  redisUrl: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL ?? "",
  redisToken: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
  /** 검수 전 콘텐츠를 보여 줄지 (개발·미리보기 전용). 운영에서는 설정하지 않음 */
  showDraftContent: process.env.SHOW_DRAFT_CONTENT === "1",
  /** 요청 제한 키를 환경별로 나눔 (운영·미리보기가 같은 Redis 사용) */
  envName: process.env.VERCEL_ENV ?? "development",
  isProduction: process.env.NODE_ENV === "production",
};
