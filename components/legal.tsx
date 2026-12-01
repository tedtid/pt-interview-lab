/** 약관·처리방침 본문용 간단한 타이포그래피 */
export function LegalSection({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-2">
      <h2 className="type-heading">{title}</h2>
      <div className="flex max-w-prose flex-col gap-2 type-body text-ink-2 [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </section>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="type-display">{title}</h1>
        <p className="type-caption text-muted-foreground">시행일: {updated}</p>
      </header>
      {children}
    </article>
  );
}
