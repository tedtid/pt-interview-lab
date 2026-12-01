import "server-only";
import { redirect } from "next/navigation";
import { readSessionUser, type SessionUser } from "./session";

export type { SessionUser } from "./session";

/** 데이터 접근 계층: 로그인 필수 화면·액션은 반드시 이걸로 사용자를 얻는다 (F-ACC-06) */
export async function requireUser(): Promise<SessionUser> {
  const user = await readSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function getOptionalUser(): Promise<SessionUser | null> {
  return readSessionUser();
}

export function llmCaller(user: SessionUser) {
  return { userId: user.id, isAdmin: user.role === "ADMIN" };
}
