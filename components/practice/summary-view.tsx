import Link from "next/link";
import { Button } from "@/components/ui/button";

type Summary = { summary: string; strengths: string[]; improvements: string[]; nextPrep: string[] };

/** F-PT-09 / F-ES-05 종합 피드백: 잘한 점 먼저, 다음에 할 일로 마무리 (Peak-End) */
export function SummaryView({ summary, retryAction }: { summary: Summary; retryAction?: () => Promise<void> }) {
  return (
    <section aria-labelledby="summary-title" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 id="summary-title" className="type-title">
          끝까지 마쳤어요
        </h2>
        <p className="max-w-prose type-body text-ink-2">{summary.summary}</p>
      </div>
      <List title="강점" items={summary.strengths} />
      <List title="보완할 점" items={summary.improvements} />
      {summary.nextPrep.length > 0 && <List title="다음에 준비할 것" items={summary.nextPrep} />}
      <div className="flex flex-wrap gap-2">
        {retryAction && (
          <form action={retryAction}>
            <Button type="submit" variant="outline">
              다시 풀기
            </Button>
          </form>
        )}
        <Button asChild variant="outline">
          <Link href="/history">기록 보기</Link>
        </Button>
        <Button asChild>
          <Link href="/">홈으로</Link>
        </Button>
      </div>
    </section>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="type-label">{title}</h3>
      <ul className="flex max-w-prose list-disc flex-col gap-1 pl-5 type-body text-ink-2">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
