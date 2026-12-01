import { z } from "zod";

/** 평가 항목 6개 (기획서 6장) */
export const CRITERIA = ["문제 정의", "키워드 활용", "해결 방안", "리스크와 극복", "경험·SW 지식 연결", "논리 구조"] as const;
export type Criterion = (typeof CRITERIA)[number];

/** F-PT-05 PT 답변 평가 응답 */
export const PtEvaluationSchema = z.object({
  items: z
    .array(
      z.object({
        name: z.enum(CRITERIA),
        score: z.number().int().min(1).max(5),
        evidence: z.string().describe("답변에서 그대로 인용한 근거 문장. 해당 내용이 없으면 빈 문자열"),
        tip: z.string().min(1).describe("한 줄 개선점"),
      })
    )
    .length(6),
  strengths: z.array(z.string().min(1)).min(1).max(2),
  improvements: z.array(z.string().min(1)).min(1).max(2),
  expectedQuestions: z.array(z.string().min(1)).min(1).max(2),
  factIssues: z.array(z.string().min(1)).max(3).describe("사실과 다르게 설명한 개념. 없으면 빈 배열"),
  summary: z.string().min(1).describe("한 줄 총평"),
});
export type PtEvaluation = z.infer<typeof PtEvaluationSchema>;

/** 꼬리 질문 단계 (기획서 7.2) */
export const STAGES = ["CONCEPT", "CASE", "IMPLEMENT", "WEAKNESS", "EXPERIENCE"] as const;
export type Stage = (typeof STAGES)[number];

/** F-PT-06 꼬리 질문 응답 */
export const FollowUpSchema = z.object({
  feedback: z.string().describe("직전 답변에 대한 1~2문장 피드백. 첫 질문이면 빈 문자열"),
  question: z.string().min(1).describe("다음 질문 1개"),
  stage: z.enum(STAGES),
});
export type FollowUp = z.infer<typeof FollowUpSchema>;

/** F-PT-09 / F-ES-05 종합 피드백 */
export const SummarySchema = z.object({
  summary: z.string().min(1).describe("총평 2~3문장"),
  strengths: z.array(z.string().min(1)).min(1).max(3),
  improvements: z.array(z.string().min(1)).min(1).max(3),
  nextPrep: z.array(z.string().min(1)).max(3).describe("다음에 준비할 질문이나 주제"),
});
export type Summary = z.infer<typeof SummarySchema>;

/** 루브릭 강제: 근거 인용이 없는 항목은 최대 2점 (기획서 6장 "근거 없이 후하게 주지 않는다") */
export function enforceRubric(e: PtEvaluation): PtEvaluation {
  return { ...e, items: e.items.map((i) => (i.evidence.trim() ? i : { ...i, score: Math.min(i.score, 2) })) };
}

/** 평가 결과에서 총점 계산 (모델이 더하지 않게 코드에서) */
export function totalScore(e: Pick<PtEvaluation, "items">) {
  return e.items.reduce((s, i) => s + i.score, 0);
}

export const MAX_FOLLOW_UPS = 5;
export const MAX_ANSWER_LENGTH = 2000;
