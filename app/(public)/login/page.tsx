import type { Metadata } from "next";
import { LoginForm } from "@/features/account/components/auth-forms";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="type-display">로그인</h1>
        <p className="type-body text-muted-foreground">PT 면접과 에세이 면접을 실전처럼 연습해요.</p>
      </div>
      <LoginForm />
    </div>
  );
}
