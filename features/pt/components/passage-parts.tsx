import type { PassageView } from "@/features/content/queries";

/** 지문: 카드로 감싸지 않고 바탕 위에 (domain.md, SKILL.md 디자인 방향) */
export function PassageArticle({ p }: { p: PassageView }) {
  return (
    <article className="flex flex-col gap-3">
      <span className="type-micro text-muted-foreground">
        연습용으로 생성된 가상 지문{p.isPrivate ? " · 내가 만든 지문" : ""}
        {!p.reviewed && !p.isPrivate ? " · 검수 전" : ""}
      </span>
      <h2 className="text-balance type-title">{p.title}</h2>
      <div className="flex max-w-prose flex-col gap-3">
        {p.paragraphs.map((para, i) => (
          <p key={i} className="type-body text-ink-2">
            {para}
          </p>
        ))}
      </div>
    </article>
  );
}

/** 문제지: 테두리 없는 옅은 면 */
export function QuestionSheet({ p }: { p: PassageView }) {
  return (
    <section aria-labelledby="sheet-title" className="flex flex-col gap-4 rounded-xl bg-muted p-5 lg:p-6">
      <h2 id="sheet-title" className="type-heading">
        문제지
      </h2>
      <ol className="flex list-decimal flex-col gap-2 pl-5 type-body">
        {p.conditions.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <span className="type-caption font-semibold text-ink-2">제시 키워드</span>
        {p.sheetKeywords.map((k) => (
          <span key={k} className="rounded-full bg-card px-3 py-1 type-caption font-medium text-primary">
            {k}
          </span>
        ))}
      </div>
    </section>
  );
}
