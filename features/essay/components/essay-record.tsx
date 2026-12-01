import { SummaryView } from "@/components/practice/summary-view";
import { Transcript } from "@/components/practice/transcript";
import { retryEssay } from "../actions";
import type { EssaySessionView } from "../queries";

/** F-HIS-02 에세이 면접 기록 */
export function EssayRecord({ s }: { s: EssaySessionView }) {
  return (
    <>
      {s.status === "ABANDONED" && <p className="rounded-md bg-muted px-4 py-3 type-caption text-ink-2">끝내지 않고 중단된 면접이에요.</p>}
      {s.summary && <SummaryView summary={s.summary} retryAction={retryEssay.bind(null, s.id)} />}
      <section className="flex flex-col gap-2 rounded-xl bg-muted p-5">
        <h2 className="type-label">{s.essay.question}</h2>
        <p className="whitespace-pre-wrap type-body text-ink-2">{s.essay.answer}</p>
      </section>
      <Transcript title="면접 대화" turns={s.turns} assists={s.assists} />
    </>
  );
}
