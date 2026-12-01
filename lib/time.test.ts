import { describe, expect, it } from "vitest";
import { formatKoreanDate, startOfTodayKst } from "./time";

describe("startOfTodayKst", () => {
  it("한국 시간 자정을 기준으로 하루를 나눈다", () => {
    // 2026-12-01 23:30 KST = 2026-12-01 14:30 UTC
    expect(startOfTodayKst(new Date("2026-12-01T14:30:00Z")).toISOString()).toBe("2026-11-30T15:00:00.000Z");
    // 2026-12-02 00:10 KST = 2026-12-01 15:10 UTC → 새 날
    expect(startOfTodayKst(new Date("2026-12-01T15:10:00Z")).toISOString()).toBe("2026-12-01T15:00:00.000Z");
  });
});

describe("formatKoreanDate", () => {
  it("한국 날짜로 표시한다", () => {
    expect(formatKoreanDate(new Date("2026-12-01T15:10:00Z"))).toBe("12월 2일");
  });
});
