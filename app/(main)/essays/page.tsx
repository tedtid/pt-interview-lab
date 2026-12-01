import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { startEssayInterview } from "@/features/essay/actions";
import { listEssays } from "@/features/essay/queries";
import { requireUser } from "@/lib/auth";
import { formatKoreanDate } from "@/lib/time";

export const metadata: Metadata = { title: "에세이 면접" };

/** F-ES-01 에세이 목록 */
export default async function EssaysPage() {
  const user = await requireUser();
  const essays = await listEssays(user.id);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="type-display">에세이 면접</h1>
          <p className="type-body text-muted-foreground">내 에세이를 바탕으로 면접관이 질문해요.</p>
        </div>
        <Button asChild>
          <Link href="/essays/new">에세이 등록</Link>
        </Button>
      </header>

      {essays.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="type-heading">등록한 에세이가 없어요</p>
          <p className="type-body text-muted-foreground">지원할 때 쓴 에세이를 등록하면 면접을 시작할 수 있어요.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {essays.map((e) => (
            <li key={e.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/essays/${e.id}`} className="flex min-w-0 flex-col gap-0.5 hover:underline">
                <span className="type-micro text-muted-foreground">{formatKoreanDate(e.updatedAt)} 수정</span>
                <span className="truncate type-label">{e.question}</span>
              </Link>
              <form action={startEssayInterview.bind(null, e.id)}>
                <Button type="submit" variant="outline" size="sm">
                  면접 시작
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
