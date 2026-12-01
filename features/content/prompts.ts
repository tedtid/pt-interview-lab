// 콘텐츠 생성 프롬프트 (스크립트와 앱이 함께 사용, server-only 없음)
import { z } from "zod";
import { KeywordCardContentSchema, STANDARD_CONDITIONS, type KeywordFile } from "./schemas";

export const CARD_PROMPT_VERSION = "card-v1";
export const PASSAGE_PROMPT_VERSION = "passage-v1";

export const CARD_SYSTEM = `당신은 IT 기업 면접 대비 강사입니다. 지원자가 PT 면접에서 쓸 키워드 정리 카드를 만듭니다.
규칙:
- 한국어, 짧고 정확한 문장. 각 항목은 한 문장.
- 확실하지 않은 수치·통계·연도·기업명은 쓰지 않는다. 일반적으로 알려진 사실만.
- 순서: 개념 → 활용 → 장점 → 리스크 → 극복 방안. 면접관이 물어볼 포인트도 2~4개.
- 리스크와 극복 방안은 서로 짝이 맞게.`;

export function cardPrompt(k: KeywordFile) {
  return `키워드: ${k.name}
함께 엮이는 키워드: ${k.relatedKeywords.join(", ")}
관련 사회 문제: ${k.socialIssues.join(", ")}

이 키워드의 정리 카드를 만들어 주세요.`;
}

export const CardResponseSchema = KeywordCardContentSchema;

/** 생성 응답 (문제지 조건은 표준 조건을 코드에서 붙인다) */
export const PassageResponseSchema = z.object({
  title: z.string().min(5).max(60).describe("기사 제목"),
  body: z.string().min(400).max(1400).describe("기사 본문, 문단은 빈 줄로 구분"),
  keywords: z.array(z.string().min(1)).min(2).max(3).describe("문제지에 제시할 키워드 2~3개"),
});
export type PassageResponse = z.infer<typeof PassageResponseSchema>;

export const PASSAGE_SYSTEM = `당신은 IT PT 면접 출제자입니다. 지원자가 읽고 5분 발표를 준비할 "기사형 지문"을 만듭니다.
규칙:
- 한국어 신문 기사 문체(~했다, ~이다). 제목 1개 + 본문 3~5문단, 본문 600~900자.
- 실존 언론사, 기자, 특정 인물·기업 이름을 쓰지 않는다. 가상의 상황이지만 현실적으로.
- 수치·통계는 지어내지 말고 "늘고 있다", "알려졌다"처럼 일반화한다.
- 기술의 확산·장점과 함께 사회 이슈와 문제점(리스크, 부작용, 논쟁)을 반드시 담는다. 지원자가 문제를 정의하고 해결책을 제안할 여지를 남긴다.
- 해결책이나 정답을 기사 안에서 제시하지 않는다.
- keywords에는 문제지에 제시할 키워드 2~3개(주 키워드 포함, 짧은 명사)를 넣는다.`;

export function passagePrompt(k: Pick<KeywordFile, "name" | "relatedKeywords" | "socialIssues">, angle?: string) {
  return `주 키워드: ${k.name}
함께 엮을 수 있는 키워드: ${k.relatedKeywords.join(", ")}
관련 사회 문제: ${k.socialIssues.join(", ")}
${angle ? `이번 지문의 초점: ${angle}` : ""}

위 키워드로 기사형 지문 1개를 만들어 주세요.`;
}

export function toQuestionSheet(r: PassageResponse) {
  return { conditions: [...STANDARD_CONDITIONS], keywords: r.keywords };
}
