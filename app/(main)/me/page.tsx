import type { Metadata } from "next";
import { ChangePasswordForm, DeleteAccountDialog, LogoutButton } from "@/features/account/components/account-forms";
import { requireUser } from "@/lib/auth";
import { getDailyUsage } from "@/lib/limits/daily";

export const metadata: Metadata = { title: "내 정보" };

export default async function MePage() {
  const user = await requireUser();
  const usage = await getDailyUsage(user.id, user.role === "ADMIN");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="type-display">내 정보</h1>
        <p className="type-body text-muted-foreground">{user.nickname}</p>
      </header>

      {usage.remaining !== null && (
        <section aria-labelledby="usage-title" className="flex flex-col gap-1">
          <h2 id="usage-title" className="type-heading">
            오늘 남은 횟수
          </h2>
          <p className="type-body">
            <span className="type-number">{usage.remaining}</span> / <span className="type-number">{usage.limit}</span>
          </p>
        </section>
      )}

      <section aria-labelledby="pw-title" className="flex max-w-sm flex-col gap-4">
        <h2 id="pw-title" className="type-heading">
          비밀번호 바꾸기
        </h2>
        <ChangePasswordForm />
      </section>

      <section aria-labelledby="session-title" className="flex flex-col gap-3 border-t border-border pt-8">
        <h2 id="session-title" className="sr-only">
          로그아웃과 탈퇴
        </h2>
        <LogoutButton />
        <DeleteAccountDialog />
      </section>
    </main>
  );
}
