type Turn = { id: string; role: "INTERVIEWER" | "USER"; content: string; feedback: string | null };
type Assist = { turnId: string | null; kind: "HINT" | "RECOMMEND"; content: string };

const KIND = { HINT: "열어 본 힌트", RECOMMEND: "열어 본 추천 답변" } as const;

/** 끝난 대화 기록 + 그때 열어 본 도움 (F-HIS-02) */
export function Transcript({ turns, assists, title = "꼬리 질문 대화" }: { turns: Turn[]; assists: Assist[]; title?: string }) {
  if (turns.length === 0) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="type-heading">{title}</h2>
      <ol className="flex flex-col gap-3">
        {turns.map((t) => (
          <li key={t.id} className={t.role === "USER" ? "flex max-w-md flex-col self-end" : "flex max-w-md flex-col gap-2"}>
            {t.role === "INTERVIEWER" ? (
              <>
                <span className="type-micro text-muted-foreground">면접관</span>
                <div className="flex flex-col gap-2 rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3">
                  {t.feedback && <p className="border-b border-border pb-2 type-caption text-muted-foreground">{t.feedback}</p>}
                  <p className="type-body">{t.content}</p>
                </div>
                {assists
                  .filter((a) => a.turnId === t.id)
                  .map((a) => (
                    <details key={a.kind} className="rounded-md bg-muted px-4 py-2">
                      <summary className="cursor-pointer py-1 type-caption font-semibold text-ink-2">{KIND[a.kind]}</summary>
                      <p className="whitespace-pre-wrap pt-1 pb-2 type-caption text-ink-2">{a.content}</p>
                    </details>
                  ))}
              </>
            ) : (
              <>
                <span className="sr-only">내 답변</span>
                <p className="whitespace-pre-wrap rounded-xl rounded-tr-sm bg-primary px-4 py-3 type-body text-primary-foreground">{t.content}</p>
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function AnswerAssists({ assists }: { assists: Assist[] }) {
  const list = assists.filter((a) => a.turnId === null);
  if (!list.length) return null;
  return (
    <div className="flex flex-col gap-2">
      {list.map((a) => (
        <details key={a.kind} className="rounded-md bg-muted px-4 py-2">
          <summary className="cursor-pointer py-1 type-caption font-semibold text-ink-2">{KIND[a.kind]}</summary>
          <p className="whitespace-pre-wrap pt-1 pb-2 type-caption text-ink-2">{a.content}</p>
        </details>
      ))}
    </div>
  );
}
