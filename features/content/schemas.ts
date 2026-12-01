// F-CNT: 공유 콘텐츠(content/ JSON)와 DB에 저장되는 콘텐츠 JSON의 형식.
// seed 스크립트, 생성 스크립트, 앱 코드가 모두 이 스키마로 검증한다.
import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "소문자, 숫자, 하이픈만 사용");

export const TierSchema = z.enum(["S", "A", "B"]);

/** content/keywords.json 의 항목 */
export const KeywordFileSchema = z.object({
  id: slug,
  name: z.string().min(1),
  tier: TierSchema,
  relatedKeywords: z.array(z.string().min(1)),
  socialIssues: z.array(z.string().min(1)),
});
export const KeywordListFileSchema = z.array(KeywordFileSchema);
export type KeywordFile = z.infer<typeof KeywordFileSchema>;

/** 키워드 카드 (A4 정리): 개념 → 활용 → 장점 → 리스크 → 극복 방안 (기획서 2.2) */
export const KeywordCardContentSchema = z.object({
  concept: z.string().min(1).describe("개념 설명 2~3문장"),
  uses: z.array(z.string().min(1)).min(2).max(5).describe("활용 사례"),
  pros: z.array(z.string().min(1)).min(2).max(5).describe("장점"),
  risks: z.array(z.string().min(1)).min(2).max(5).describe("리스크·한계"),
  mitigations: z.array(z.string().min(1)).min(2).max(5).describe("리스크 극복 방안"),
  interviewPoints: z.array(z.string().min(1)).max(5).optional().describe("면접관이 물어볼 만한 포인트"),
});
export type KeywordCardContent = z.infer<typeof KeywordCardContentSchema>;

/** content/cards/<keywordId>.json */
export const KeywordCardFileSchema = z.object({
  keywordId: slug,
  content: KeywordCardContentSchema,
});

/** 문제지: 조건 3개 + 제시 키워드 (기획서 PT 형식) */
export const QuestionSheetSchema = z.object({
  conditions: z.array(z.string().min(1)).length(3),
  keywords: z.array(z.string().min(1)).min(2).max(4),
});
export type QuestionSheet = z.infer<typeof QuestionSheetSchema>;

/** 표준 문제지 조건 (기출 후기 기준) */
export const STANDARD_CONDITIONS = [
  "기사 속 사회 이슈와 문제점을 도출하세요.",
  "제시된 키워드를 2개 이상 포함하세요.",
  "본인의 경험과 SW 지식을 활용하세요.",
] as const;

/** content/passages/<id>.json */
export const PassageFileSchema = z.object({
  id: slug,
  title: z.string().min(1),
  body: z.string().min(1),
  keywordIds: z.array(slug).min(1),
  questionSheet: QuestionSheetSchema,
});
export type PassageFile = z.infer<typeof PassageFileSchema>;
