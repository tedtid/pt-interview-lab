"use client";

import { useCallback, useState, useTransition } from "react";
import { FormMessage } from "@/components/form-field";
import { Countdown } from "@/components/practice/countdown";
import { PracticeHeader } from "@/components/practice/practice-header";
import type { PassageView } from "@/features/content/queries";
import { choosePassage } from "../actions";

/** F-PT-02 지문 2개 중 선택 (실전: 1분, 시간 끝나면 첫 번째 자동 선택) */
export function ChoosePassage({ sessionId, candidates, mode, deadline }: { sessionId: string; candidates: PassageView[]; mode: "REAL" | "PRACTICE"; deadline: string | null }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  const pick = useCallback(
    (id: string) =>
      start(async () => {
        const r = await choosePassage(sessionId, id);
        if (!r.ok) setError(r.error);
      }),
    [sessionId]
  );
  const onExpire = useCallback(() => candidates[0] && pick(candidates[0].id), [candidates, pick]);

  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader
        meta={`PT 연습 · ${mode === "REAL" ? "실전 모드" : "연습 모드"}`}
        title="지문 고르기"
        width="max-w-3xl"
        right={mode === "REAL" && deadline ? <Countdown deadline={deadline} label="지문 선택 시간" onExpire={onExpire} /> : undefined}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 lg:px-6">
        <div className="flex flex-col gap-1">
          <h2 className="type-title">지문 {candidates.length}개 중 하나를 골라 주세요</h2>
          {mode === "REAL" && <p className="type-caption text-muted-foreground">1분 안에 고르지 않으면 첫 번째 지문으로 시작해요.</p>}
        </div>
        <FormMessage message={error} />
        <ul className="flex flex-col gap-3">
          {candidates.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                disabled={pending}
                onClick={() => pick(p.id)}
                className="flex w-full flex-col gap-2 rounded-xl border border-border bg-card p-5 text-left hover:border-primary disabled:opacity-60"
              >
                <span className="type-micro text-muted-foreground">지문 {i + 1}</span>
                <span className="type-heading">{p.title}</span>
                <span className="line-clamp-2 type-caption text-ink-2">{p.paragraphs[0]}</span>
                <span className="flex flex-wrap gap-1.5">
                  {p.sheetKeywords.map((k) => (
                    <span key={k} className="rounded-full bg-brand-soft px-2.5 py-0.5 type-micro font-medium text-primary">
                      {k}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {pending && (
          <p role="status" className="type-caption text-muted-foreground">
            지문을 여는 중이에요
          </p>
        )}
      </main>
    </div>
  );
}
