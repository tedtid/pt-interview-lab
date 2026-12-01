import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "탈퇴 완료" };

export default function GoodbyePage() {
  return (
    <div className="mx-auto flex max-w-sm flex-col gap-4">
      <h1 className="type-display">탈퇴했어요</h1>
      <p className="type-body text-ink-2">연습 기록과 에세이를 포함한 모든 정보를 지웠어요. 그동안 이용해 주셔서 고마워요.</p>
      <Button asChild variant="outline" className="self-start">
        <Link href="/signup">다시 가입하기</Link>
      </Button>
    </div>
  );
}
