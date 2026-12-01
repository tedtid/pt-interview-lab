import { z } from "zod";

/** 닉네임 금지어 (F-ACC-01). 운영 사칭·공식 오인을 막는 단어 + 대표적 비속어 */
const BANNED = [
  "admin", "administrator", "운영자", "관리자", "운영진", "공식", "ssafy", "싸피", "삼성", "samsung",
  "시발", "씨발", "ㅅㅂ", "병신", "ㅂㅅ", "개새", "좆", "지랄", "미친놈", "미친년", "fuck", "shit",
];

export function normalizeNickname(raw: string) {
  return raw.normalize("NFC").trim();
}

function hasBannedWord(nickname: string) {
  const compact = nickname.toLowerCase().replace(/[\s._-]/g, "");
  return BANNED.some((w) => compact.includes(w));
}

export const nicknameSchema = z
  .string()
  .transform(normalizeNickname)
  .pipe(
    z
      .string()
      .min(2, "닉네임은 2~16자로 입력해 주세요.")
      .max(16, "닉네임은 2~16자로 입력해 주세요.")
      .regex(/^[가-힣a-zA-Z0-9._-]+$/, "닉네임은 한글, 영문, 숫자, . _ - 만 쓸 수 있어요.")
      .refine((v) => !hasBannedWord(v), "사용할 수 없는 단어가 들어 있어요. 다른 닉네임을 입력해 주세요.")
  );

export const passwordSchema = z
  .string()
  .min(8, "비밀번호는 8자 이상으로 입력해 주세요.")
  .max(128, "비밀번호는 128자 이하로 입력해 주세요.");

export const signupSchema = z
  .object({
    nickname: nicknameSchema,
    password: passwordSchema,
    passwordConfirm: z.string(),
    agreeTerms: z.literal("on", { error: "이용약관에 동의해 주세요." }),
    agreePrivacy: z.literal("on", { error: "개인정보 처리방침에 동의해 주세요." }),
    agreeAi: z.literal("on", { error: "외부 AI 전송·활용 안내에 동의해 주세요." }),
  })
  .refine((v) => v.password === v.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "비밀번호가 서로 달라요. 다시 확인해 주세요.",
  });

export const loginSchema = z.object({
  nickname: z.string().transform(normalizeNickname).pipe(z.string().min(1, "닉네임을 입력해 주세요.")),
  password: z.string().min(1, "비밀번호를 입력해 주세요."),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "현재 비밀번호를 입력해 주세요."),
    newPassword: passwordSchema,
    newPasswordConfirm: z.string(),
  })
  .refine((v) => v.newPassword === v.newPasswordConfirm, {
    path: ["newPasswordConfirm"],
    message: "새 비밀번호가 서로 달라요. 다시 확인해 주세요.",
  });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "비밀번호를 입력해 주세요."),
});

/** 폼 액션 결과 (useActionState) */
export type FormState = {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
};

export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
