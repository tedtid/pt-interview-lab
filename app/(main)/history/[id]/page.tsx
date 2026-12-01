import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SummaryView } from "@/components/practice/summary-view";
import { AnswerAssists, Transcript } from "@/components/practice/transcript";
import { EssayRecord } from "@/features/essay/components/essay-record";
import { getEssaySession } from "@/features/essay/queries";
import { loadOwnedSession } from "@/features/practice/session";
import { retryPt } from "@/features/pt/actions";
import { EvaluationView } from "@/features/pt/components/evaluation-view";
import { PassageArticle, QuestionSheet } from "@/features/pt/components/passage-parts";
import { getPtSession } from "@/features/pt/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "연습 기록" };

/** F-HIS-02 세션 상세, F-HIS-03 다시 풀기 */
export default async function HistoryDetailPage({ params }: PageProps<"/history/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const base = await loadOwnedSession(user.id, id);
  if (!base) notFound();
  const inProgress = base.status !== "COMPLETED" && base.status !== "ABANDONED";
  if (inProgress) redirect(base.type === "PT" ? `/pt/${id}` : `/essay/${id}`);

  const back = (
    <Link href="/history" className="-ml-2 flex w-fit items-center gap-1 rounded-sm px-2 py-2 type-caption text-ink-2 hover:bg-muted">
      <ChevronLeft className="size-4" aria-hidden="true" />
      연습 기록
    </Link>
  );

  if (base.type === "ESSAY") {
    const s = await getEssaySession(user.id, id);
    if (!s) notFound();
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6 lg:py-8">
        {back}
        <EssayRecord s={s} />
      </main>
    );
  }

  const s = await getPtSession(user.id, id);
  if (!s) notFound();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6 lg:py-8">
      {back}
      {s.status === "ABANDONED" && <p className="rounded-md bg-muted px-4 py-3 type-caption text-ink-2">끝내지 않고 중단된 연습이에요.</p>}
      {s.summary && <SummaryView summary={s.summary} retryAction={retryPt.bind(null, s.id)} />}
      {s.passage && (
        <div className="flex flex-col gap-6">
          <PassageArticle p={s.passage} />
          <QuestionSheet p={s.passage} />
        </div>
      )}
      <section className="flex flex-col gap-2">
        <h2 className="type-heading">내 발표 내용</h2>
        <p className="max-w-prose whitespace-pre-wrap type-body text-ink-2">{s.answer ?? (s.draftAnswer || "(제출하지 않음)")}</p>
        <AnswerAssists assists={s.assists} />
      </section>
      {s.evaluation && <EvaluationView evaluation={s.evaluation} />}
      <Transcript turns={s.turns} assists={s.assists} />
      {!s.summary && s.passage && (
        <form action={retryPt.bind(null, s.id)}>
          <button type="submit" className="type-label text-primary underline-offset-4 hover:underline">
            같은 지문으로 다시 풀기
          </button>
        </form>
      )}
    </main>
  );
}
