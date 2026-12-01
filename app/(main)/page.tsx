import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";

// 홈: 이어 하기·랜덤 키워드·학습 진도·최근 기록은 각 기능 구현 후 채움 (domain.md 홈)
export default async function HomePage() {
  const user = await requireUser();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <h1 className="type-display">
        {user.nickname}님,
        <br />
        오늘도 한 문제 연습해 볼까요?
      </h1>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button asChild size="lg">
          <Link href="/pt/new">PT 연습 시작</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/essays">에세이 면접</Link>
        </Button>
      </div>
    </main>
  );
}
