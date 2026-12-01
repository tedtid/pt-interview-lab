import { describe, expect, it } from "vitest";
import { CRITERIA, enforceRubric, totalScore, type PtEvaluation } from "./schemas";

const base = (evidence: string, score: number): PtEvaluation => ({
  items: CRITERIA.map((name) => ({ name, score, evidence, tip: "보완해 보세요." })),
  strengths: ["a"],
  improvements: ["b"],
  expectedQuestions: ["c"],
  factIssues: [],
  summary: "요약",
});

describe("enforceRubric", () => {
  it("근거 인용이 없는 항목은 최대 2점", () => {
    const e = enforceRubric(base("", 4));
    expect(e.items.every((i) => i.score === 2)).toBe(true);
    expect(totalScore(e)).toBe(12);
  });

  it("근거가 있으면 점수를 그대로 둔다", () => {
    const e = enforceRubric(base("발표 문장", 5));
    expect(totalScore(e)).toBe(30);
  });

  it("공백뿐인 근거는 없는 것으로 본다", () => {
    expect(enforceRubric(base("   ", 5)).items[0].score).toBe(2);
  });
});
