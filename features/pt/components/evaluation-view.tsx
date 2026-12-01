import { ChevronDown, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PtEvaluation } from "../schemas";

/**
 * F-PT-05 평가 (domain.md PT 3)
 * 큰 숫자 하나 → 요약 → 항목별. 항목은 접어 두고 3점 이하만 처음부터 펼침.
 */
export function EvaluationView({ evaluation }: { evaluation: PtEvaluation & { total: number } }) {
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="score-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="score-title" className="type-caption font-semibold text-muted-foreground">
            총점
          </h2>
          <p className="type-score">
            {evaluation.total}
            <span className="type-number text-xl text-muted-foreground"> / 30</span>
          </p>
          <p className="type-body text-ink-2">{evaluation.summary}</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SummaryBox title="잘한 점" items={evaluation.strengths} tone="brand" />
          <SummaryBox title="보완할 점" items={evaluation.improvements} tone="neutral" />
        </div>
      </section>

      {evaluation.factIssues.length > 0 && (
        <section aria-labelledby="fact-title" className="flex flex-col gap-2 rounded-xl bg-danger-soft p-4">
          <h2 id="fact-title" className="flex items-center gap-1.5 type-label text-destructive">
            <TriangleAlert className="size-4" aria-hidden="true" />
            사실과 다른 설명
          </h2>
          <ul className="flex list-disc flex-col gap-1 pl-5 type-caption">
            {evaluation.factIssues.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="items-title" className="flex flex-col">
        <h2 id="items-title" className="pb-2 type-heading">
          항목별 평가
        </h2>
        <ul className="divide-y divide-border border-y border-border">
          {evaluation.items.map((it) => (
            <li key={it.name}>
              <details open={it.score <= 3} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="type-label">{it.name}</span>
                  <span className="flex items-center gap-2">
                    <ScoreBar score={it.score} />
                    <span className="w-8 text-right type-number type-caption">{it.score}/5</span>
                    <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                  </span>
                </summary>
                <div className="flex flex-col gap-2 pb-4">
                  {it.evidence ? (
                    <p className="border-l-2 border-track pl-3 type-caption text-muted-foreground">“{it.evidence}”</p>
                  ) : (
                    <p className="type-caption text-muted-foreground">답변에서 이 내용을 찾지 못했어요.</p>
                  )}
                  <p className="type-caption">{it.tip}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="eq-title" className="flex flex-col gap-2">
        <h2 id="eq-title" className="type-label">
          면접관이 물어볼 만한 질문
        </h2>
        <ul className="flex list-disc flex-col gap-1 pl-5 type-caption text-ink-2">
          {evaluation.expectedQuestions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function SummaryBox({ title, items, tone }: { title: string; items: string[]; tone: "brand" | "neutral" }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-md p-4", tone === "brand" ? "bg-brand-soft" : "bg-muted")}>
      <h3 className={cn("type-caption font-semibold", tone === "brand" ? "text-primary" : "text-ink-2")}>{title}</h3>
      <ul className="flex flex-col gap-1.5">
        {items.map((t) => (
          <li key={t} className="type-caption">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreBar({ score }: { score: number }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={cn("size-2 rounded-xs", n <= score ? "bg-primary" : "bg-input/40")} />
      ))}
    </span>
  );
}
