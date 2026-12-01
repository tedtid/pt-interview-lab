import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getKeywordWithCard } from "@/features/content/queries";
import { KeywordNote } from "@/features/keywords/components/keyword-note";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "키워드 카드" };

const SECTIONS = [
  { key: "uses", title: "활용" },
  { key: "pros", title: "장점" },
  { key: "risks", title: "리스크" },
  { key: "mitigations", title: "극복 방안" },
] as const;

/** F-KW-02 카드 보기, F-KW-03~05 */
export default async function KeywordPage({ params }: PageProps<"/keywords/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const data = await getKeywordWithCard(id);
  if (!data) notFound();
  const { keyword, card } = data;
  const note = await prisma.keywordNote.findUnique({ where: { userId_keywordId: { userId: user.id, keywordId: id } } });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-col gap-3">
        <Link href="/keywords" className="-ml-2 flex w-fit items-center gap-1 rounded-sm px-2 py-2 type-caption text-ink-2 hover:bg-muted">
          <ChevronLeft className="size-4" aria-hidden="true" />
          키워드 목록
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-sm bg-foreground px-2 py-0.5 type-micro font-semibold text-background">{keyword.tier}급</span>
          {card && !card.reviewed && (
            <span className="rounded-sm bg-muted px-2 py-0.5 type-micro font-semibold text-ink-2">검수 전 초안</span>
          )}
        </div>
        <h1 className="type-display">{keyword.name}</h1>
        <p className="type-caption text-muted-foreground">
          함께 엮을 키워드: {keyword.relatedKeywords.join(", ")} · 관련 사회 문제: {keyword.socialIssues.join(", ")}
        </p>
      </div>

      {card ? (
        <article className="flex flex-col gap-6">
          <section className="flex flex-col gap-2">
            <h2 className="type-heading">개념</h2>
            <p className="max-w-prose type-body text-ink-2">{card.content.concept}</p>
          </section>
          {SECTIONS.map((s) => (
            <section key={s.key} className="flex flex-col gap-2">
              <h2 className="type-heading">{s.title}</h2>
              <ul className="flex max-w-prose list-disc flex-col gap-1.5 pl-5 type-body text-ink-2">
                {card.content[s.key].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          {card.content.interviewPoints && card.content.interviewPoints.length > 0 && (
            <section className="flex flex-col gap-2 rounded-xl bg-muted p-5">
              <h2 className="type-heading">면접관이 물어볼 포인트</h2>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 type-body text-ink-2">
                {card.content.interviewPoints.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      ) : (
        <p className="rounded-xl bg-muted p-5 type-body text-ink-2">카드를 준비하고 있어요. 이 키워드로 먼저 연습해 볼 수 있어요.</p>
      )}

      <KeywordNote keywordId={id} initialMemo={note?.memo ?? ""} initialStudied={note?.studied ?? false} />

      <Button asChild size="lg" className="sm:self-start">
        <Link href={`/pt/new?keyword=${id}`}>이 키워드로 연습하기</Link>
      </Button>
    </main>
  );
}
