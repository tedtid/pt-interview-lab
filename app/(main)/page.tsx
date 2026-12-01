import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toHistoryItem } from "@/features/history/format";
import { listHistory } from "@/features/history/queries";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getDailyUsage } from "@/lib/limits/daily";
import { startOfTodayKst } from "@/lib/time";

/** 홈 (domain.md): 이어 하기 → 시작 버튼 → 오늘의 랜덤 키워드 → 학습 진도 → 최근 기록 */
export default async function HomePage() {
  const user = await requireUser();
  const [history, keywords, studied, usage] = await Promise.all([
    listHistory(user.id, 20),
    prisma.keyword.findMany({ select: { id: true, name: true, tier: true, socialIssues: true }, orderBy: { sortOrder: "asc" } }),
    prisma.keywordNote.findMany({ where: { userId: user.id, studied: true }, select: { keywordId: true } }),
    getDailyUsage(user.id, user.role === "ADMIN"),
  ]);

  const resume = history.find((h) => h.inProgress);
  const recent = history.filter((h) => !h.inProgress).slice(0, 3);
  const sTier = keywords.filter((k) => k.tier === "S");
  // 날짜마다 바뀌는 오늘의 키워드 (S급)
  const today = sTier.length ? sTier[Math.floor(startOfTodayKst().getTime() / 86_400_000) % sTier.length] : null;
  const studiedSet = new Set(studied.map((s) => s.keywordId));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6 lg:py-8">
      <h1 className="type-display">
        {user.nickname}님,
        <br />
        오늘도 한 문제 연습해 볼까요?
      </h1>

      {resume && (
        <section aria-labelledby="resume-title" className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 id="resume-title" className="type-caption font-semibold text-primary">
              이어 하기
            </h2>
            <span className="type-caption text-muted-foreground">{resume.type === "PT" ? "PT 연습" : "에세이 면접"}</span>
          </div>
          <p className="type-heading">{resume.title}</p>
          <Button asChild>
            <Link href={toHistoryItem(resume).href}>계속하기</Link>
          </Button>
        </section>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button asChild size="lg" variant={resume ? "outline" : "default"}>
          <Link href="/pt/new">PT 연습 시작</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/essays">에세이 면접</Link>
        </Button>
      </div>

      {usage.remaining !== null && (
        <p className="type-caption text-muted-foreground">
          오늘 남은 횟수 <span className="type-number">{usage.remaining}</span> / <span className="type-number">{usage.limit}</span>
        </p>
      )}

      {today && (
        <section aria-labelledby="today-title" className="flex flex-col gap-2 rounded-xl bg-muted p-5">
          <h2 id="today-title" className="type-caption font-semibold text-ink-2">
            오늘의 키워드
          </h2>
          <p className="type-title">{today.name}</p>
          <p className="type-caption text-ink-2">{today.socialIssues.join(", ")}와(과) 엮어서 나오기 쉬워요.</p>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/keywords/${today.id}`}>카드 보기</Link>
            </Button>
            <Button asChild size="sm">
              <Link href={`/pt/new?keyword=${today.id}`}>이 키워드로 연습</Link>
            </Button>
          </div>
        </section>
      )}

      <section aria-labelledby="progress-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="progress-title" className="type-heading">
            키워드 학습
          </h2>
          <Link href="/keywords" className="type-caption font-semibold text-primary underline-offset-4 hover:underline">
            전체 보기
          </Link>
        </div>
        <ul className="flex flex-col gap-3">
          {(["S", "A", "B"] as const).map((t) => {
            const list = keywords.filter((k) => k.tier === t);
            const done = list.filter((k) => studiedSet.has(k.id)).length;
            return (
              <li key={t} className="flex flex-col gap-1.5">
                <div className="flex justify-between type-caption">
                  <span className="font-semibold">{t}급</span>
                  <span className="type-number text-ink-2">
                    {done} / {list.length}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-track" aria-hidden="true">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="recent-title" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="recent-title" className="type-heading">
            최근 기록
          </h2>
          <Link href="/history" className="type-caption font-semibold text-primary underline-offset-4 hover:underline">
            전체 보기
          </Link>
        </div>
        {recent.length ? (
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {recent.map((r) => {
              const i = toHistoryItem(r);
              return (
                <li key={i.id}>
                  <Link href={i.href} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 hover:bg-muted">
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="type-micro text-muted-foreground">{i.meta}</span>
                      <span className="truncate type-label">{i.title}</span>
                    </span>
                    {i.value && <span className="shrink-0 type-number type-caption">{i.value}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="type-body text-muted-foreground">아직 끝낸 연습이 없어요. 첫 연습을 시작해 보세요.</p>
        )}
      </section>
    </main>
  );
}

