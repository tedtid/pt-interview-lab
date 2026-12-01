import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";

/**
 * 로그인 세션 (도메인: AuthSession). 쿠키에는 임의 토큰만, DB에는 토큰의 SHA-256 해시만 저장.
 * 서명용 비밀 값이 필요 없다 (진행상황 2.3 결정).
 */
const COOKIE = "session";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30일
const RENEW_BEFORE_MS = 15 * 24 * 60 * 60 * 1000; // 남은 기간이 15일 미만이면 연장

function base64url(bytes: Uint8Array) {
  return Buffer.from(bytes).toString("base64url");
}

export async function hashToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Buffer.from(digest).toString("hex");
}

export async function createSession(userId: string) {
  const token = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const expiresAt = new Date(Date.now() + TTL_MS);
  await prisma.authSession.create({ data: { id: await hashToken(token), userId, expiresAt } });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export type SessionUser = { id: string; nickname: string; role: "USER" | "ADMIN" };

/** 유효한 세션의 사용자. 없거나 만료·정지면 null */
export async function readSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const id = await hashToken(token);
  const session = await prisma.authSession.findUnique({
    where: { id },
    include: { user: { select: { id: true, nickname: true, role: true, status: true } } },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now() || session.user.status !== "ACTIVE") {
    await prisma.authSession.delete({ where: { id } }).catch(() => {});
    return null;
  }
  if (session.expiresAt.getTime() - Date.now() < RENEW_BEFORE_MS) {
    await prisma.authSession.update({ where: { id }, data: { expiresAt: new Date(Date.now() + TTL_MS) } });
  }
  const { user } = session;
  return { id: user.id, nickname: user.nickname, role: user.role };
}

export async function deleteCurrentSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await prisma.authSession.deleteMany({ where: { id: await hashToken(token) } });
  }
  store.delete(COOKIE);
}

/** 비밀번호 변경 시: 현재 세션만 남기고 모두 종료 (F-ACC-04) */
export async function deleteOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  const keep = token ? await hashToken(token) : "";
  await prisma.authSession.deleteMany({ where: { userId, NOT: { id: keep } } });
}
