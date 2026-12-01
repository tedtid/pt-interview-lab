"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@/app/generated/prisma/client";
import { requireUser } from "@/lib/auth";
import { burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, deleteCurrentSession, deleteOtherSessions } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { checkRateLimit } from "@/lib/limits/ratelimit";
import {
  changePasswordSchema,
  deleteAccountSchema,
  type FormState,
  loginSchema,
  signupSchema,
  toFieldErrors,
} from "./schemas";

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** F-ACC-01 회원가입 */
export async function signup(_: FormState | undefined, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { nickname: raw.nickname ?? "" };

  if (!(await checkRateLimit("signup", await clientIp()))) {
    return { message: "짧은 시간에 가입 요청이 너무 많아요. 잠시 후 다시 시도해 주세요.", values };
  }

  const parsed = signupSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };
  const { nickname, password } = parsed.data;

  try {
    const user = await prisma.user.create({
      data: { nickname, passwordHash: await hashPassword(password), consentedAt: new Date(), lastLoginAt: new Date() },
    });
    await createSession(user.id);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { nickname: "이미 사용 중인 닉네임이에요. 다른 닉네임을 입력해 주세요." }, values };
    }
    throw err;
  }
  redirect("/");
}

/** F-ACC-02 로그인: 어느 칸이 틀렸는지 알려 주지 않음 */
export async function login(_: FormState | undefined, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const values = { nickname: raw.nickname ?? "" };

  if (!(await checkRateLimit("login", await clientIp()))) {
    return { message: "로그인 시도가 너무 많아요. 10분 뒤에 다시 시도해 주세요.", values };
  }

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };
  const { nickname, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { nickname } });
  if (!user) {
    await burnPasswordCheck(password);
    return { message: "닉네임 또는 비밀번호가 맞지 않아요.", values };
  }
  if (!(await verifyPassword(user.passwordHash, password))) {
    return { message: "닉네임 또는 비밀번호가 맞지 않아요.", values };
  }
  if (user.status !== "ACTIVE") {
    return { message: "이용이 정지된 계정이에요. 운영자에게 문의해 주세요.", values };
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSession(user.id);
  redirect("/");
}

/** F-ACC-03 로그아웃 */
export async function logout() {
  await deleteCurrentSession();
  redirect("/login");
}

/** F-ACC-04 비밀번호 변경: 다른 기기의 로그인은 모두 종료 */
export async function changePassword(_: FormState | undefined, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(row.passwordHash, parsed.data.currentPassword))) {
    return { fieldErrors: { currentPassword: "현재 비밀번호가 맞지 않아요." } };
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.newPassword) } });
  await deleteOtherSessions(user.id);
  return { ok: true, message: "비밀번호를 바꿨어요. 다른 기기에서는 로그아웃됐어요." };
}

/** F-ACC-05 회원 탈퇴: 모든 개인 데이터 삭제 (DB cascade) */
export async function deleteAccount(_: FormState | undefined, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = deleteAccountSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };

  const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(row.passwordHash, parsed.data.password))) {
    return { fieldErrors: { password: "비밀번호가 맞지 않아요." } };
  }
  await prisma.user.delete({ where: { id: user.id } });
  await deleteCurrentSession();
  redirect("/goodbye");
}
