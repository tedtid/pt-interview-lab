import type { Metadata } from "next";
import { SignupForm } from "@/features/account/components/auth-forms";

export const metadata: Metadata = { title: "가입하기" };

export default function SignupPage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="type-display">가입하기</h1>
        <p className="type-body text-muted-foreground">닉네임과 비밀번호만 있으면 돼요.</p>
      </div>
      <SignupForm />
    </div>
  );
}
