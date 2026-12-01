import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AnswerScreen } from "@/features/pt/components/answer-screen";
import { ChoosePassage } from "@/features/pt/components/choose-passage";
import { PtResult } from "@/features/pt/components/pt-result";
import { getPtSession } from "@/features/pt/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "PT 연습" };

/** PT 연습 한 세션: 상태에 따라 한 화면 안에서 단계가 바뀜 (domain.md PT) */
export default async function PtSessionPage({ params }: PageProps<"/pt/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const s = await getPtSession(user.id, id);
  if (!s) notFound();

  if (s.status === "CREATED") {
    return <ChoosePassage sessionId={s.id} candidates={s.candidates} mode={s.mode} deadline={s.choiceDeadline} />;
  }
  if (s.status === "ANSWERING" && s.passage) {
    return (
      <AnswerScreen
        sessionId={s.id}
        passage={s.passage}
        mode={s.mode}
        deadline={s.answerDeadline}
        initialDraft={s.draftAnswer}
        storedHint={s.assists.find((a) => a.kind === "HINT" && a.turnId === null)?.content}
        storedRecommend={s.assists.find((a) => a.kind === "RECOMMEND" && a.turnId === null)?.content}
      />
    );
  }
  if (s.status === "ABANDONED") {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-10 lg:px-6">
        <h1 className="type-title">끝내지 않은 연습이에요</h1>
        <p className="type-body text-ink-2">24시간 동안 진행이 없어서 연습을 닫았어요. 기록에서 지금까지의 내용을 볼 수 있어요.</p>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/history/${s.id}`}>기록 보기</Link>
          </Button>
          <Button asChild>
            <Link href="/pt/new">새 연습 시작</Link>
          </Button>
        </div>
      </main>
    );
  }
  return <PtResult s={s} />;
}
