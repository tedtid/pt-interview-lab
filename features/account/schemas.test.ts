import { describe, expect, it } from "vitest";
import { nicknameSchema, signupSchema } from "./schemas";

describe("nicknameSchema", () => {
  it("2~16자 한글·영문·숫자를 허용하고 앞뒤 공백을 지운다", () => {
    expect(nicknameSchema.parse("  면접왕 ")).toBe("면접왕");
    expect(nicknameSchema.safeParse("a").success).toBe(false);
    expect(nicknameSchema.safeParse("가".repeat(17)).success).toBe(false);
  });

  it("공식 사칭·비속어를 막는다", () => {
    expect(nicknameSchema.safeParse("SSAFY_운영").success).toBe(false);
    expect(nicknameSchema.safeParse("관리자1").success).toBe(false);
    expect(nicknameSchema.safeParse("Ad-min").success).toBe(false);
  });

  it("허용되지 않은 기호를 막는다", () => {
    expect(nicknameSchema.safeParse("면접<script>").success).toBe(false);
  });
});

describe("signupSchema", () => {
  const base = {
    nickname: "면접왕",
    password: "password1",
    passwordConfirm: "password1",
    agreeTerms: "on",
    agreePrivacy: "on",
    agreeAi: "on",
  };

  it("동의 3개가 모두 필요하다", () => {
    expect(signupSchema.safeParse(base).success).toBe(true);
    expect(signupSchema.safeParse({ ...base, agreeAi: undefined }).success).toBe(false);
  });

  it("비밀번호 확인이 다르면 실패한다", () => {
    const r = signupSchema.safeParse({ ...base, passwordConfirm: "other" });
    expect(r.success).toBe(false);
  });
});
