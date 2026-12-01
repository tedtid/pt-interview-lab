/** LLM 호출 실패를 화면 문구로 바꿀 수 있게 분류한 오류 (F-BASE-03) */
export type LlmErrorCode = "daily_limit" | "rate_limited" | "unavailable" | "invalid_response" | "not_configured";

export class LlmError extends Error {
  constructor(
    public readonly code: LlmErrorCode,
    message?: string
  ) {
    super(message ?? code);
    this.name = "LlmError";
  }
}

/** 사용자에게 보여 줄 문구 (writing.md: 무엇이 + 어떻게) */
export function llmErrorMessage(code: LlmErrorCode): string {
  switch (code) {
    case "daily_limit":
      return "오늘 사용할 수 있는 횟수를 다 썼어요. 내일 다시 이용해 주세요.";
    case "rate_limited":
      return "요청이 너무 많아요. 잠시 후 다시 시도해 주세요.";
    case "unavailable":
      return "면접관이 잠시 응답하지 못하고 있어요. 잠시 후 다시 시도해 주세요.";
    case "invalid_response":
      return "응답을 제대로 받지 못했어요. 다시 시도해 주세요.";
    case "not_configured":
      return "서비스 설정이 완료되지 않았어요. 운영자에게 알려 주세요.";
  }
}
