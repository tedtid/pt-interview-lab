"use client";

import { ArrowUp, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { PracticeHeader } from "../_components/practice-header";
import { evaluation, followUps, passage } from "../_mock";

export function ResultView({ streaming }: { streaming: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader meta="PT 연습 · 평가" title={passage.keywords.slice(0, 2).join(" · ")} />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-5 lg:px-6 lg:py-8">
        <ScoreSummary />
        <ItemScores />
        <FollowUp streaming={streaming} />
      </main>

      <Composer streaming={streaming} />
    </div>
  );
}

/** R2-1, R2-3: 큰 숫자 하나 → 요약 → 세부 */
function ScoreSummary() {
  return (
    <section aria-labelledby="score-title" className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 lg:p-6">
      <div className="flex flex-col gap-1">
        <h2 id="score-title" className="type-caption font-semibold text-muted-foreground">
          총점
        </h2>
        <p className="type-score">
          {evaluation.total}
          <span className="type-number text-xl text-muted-foreground"> / {evaluation.max}</span>
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryBox title="잘한 점" items={evaluation.strengths} tone="brand" />
        <SummaryBox title="보완할 점" items={evaluation.improvements} tone="neutral" />
      </div>
    </section>
  );
}

function SummaryBox({ title, items, tone }: { title: string; items: string[]; tone: "brand" | "neutral" }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-sm p-4", tone === "brand" ? "bg-brand-soft" : "bg-muted")}>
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

/** R2-2, R2-4: 한 줄 요약(항목 + 점수), 아래에 근거·개선점. 점수는 숫자 + 막대 */
function ItemScores() {
  return (
    <section aria-labelledby="items-title" className="rounded-xl border border-border bg-card">
      <h2 id="items-title" className="px-5 pt-5 pb-2 type-heading lg:px-6">
        항목별 평가
      </h2>
      <ul className="divide-y divide-border">
        {evaluation.items.map((it) => (
          <li key={it.name} className="flex flex-col gap-2 px-5 py-4 lg:px-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="type-label">{it.name}</h3>
              <div className="flex items-center gap-2">
                <ScoreBar score={it.score} />
                <span className="type-number type-caption w-8 text-right">{it.score}/5</span>
              </div>
            </div>
            <blockquote className="rounded-sm bg-muted px-3 py-2 type-caption text-ink-2">
              “{it.evidence}”
            </blockquote>
            <p className="type-caption">{it.tip}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ScoreBar({ score }: { score: number }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={cn("size-2 rounded-[2px]", n <= score ? "bg-primary" : "bg-track")} />
      ))}
    </span>
  );
}

/** R3: 메신저 관례 (면접관 왼쪽, 나 오른쪽) */
function FollowUp({ streaming }: { streaming: boolean }) {
  return (
    <section aria-labelledby="fu-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 id="fu-title" className="type-heading">
          꼬리 질문
        </h2>
        <span className="type-number type-caption text-muted-foreground">
          {followUps.turn} / {followUps.maxTurns}
        </span>
      </div>
      <ol className="flex flex-col gap-3" aria-live="polite">
        {followUps.messages.map((m, i) =>
          m.role === "interviewer" ? (
            <li key={i} className="flex max-w-[85%] flex-col gap-1.5">
              <span className="type-micro text-muted-foreground">면접관</span>
              <div className="flex flex-col gap-2 rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3">
                {"feedback" in m && m.feedback && (
                  <p className="border-b border-border pb-2 type-caption text-muted-foreground">{m.feedback}</p>
                )}
                <p className="type-body">{m.text}</p>
              </div>
            </li>
          ) : (
            <li key={i} className="flex max-w-[85%] flex-col self-end">
              <span className="sr-only">내 답변</span>
              <p className="rounded-xl rounded-tr-sm bg-primary px-4 py-3 type-body text-primary-foreground">{m.text}</p>
            </li>
          )
        )}
        {streaming && (
          <li className="flex max-w-[85%] flex-col self-end">
            <span className="sr-only">내 답변</span>
            <p className="rounded-xl rounded-tr-sm bg-primary px-4 py-3 type-body text-primary-foreground">
              양자화로 모델 크기를 줄이고, 필요한 기능만 남긴 작은 모델을 쓰겠습니다.
            </p>
          </li>
        )}
        {streaming && (
          <li className="flex max-w-[85%] flex-col gap-1.5">
            <span className="type-micro text-muted-foreground">면접관</span>
            <div className="min-h-16 rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3">
              <p className="type-body">
                좋아요. 그렇게 줄이면 정확도가 떨어질 텐데, 그건 어떻게
                <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-foreground align-middle" aria-hidden="true" />
              </p>
            </div>
          </li>
        )}
      </ol>
    </section>
  );
}

/** R3-1, R3-3, R3-4: 하단 고정 입력창, 보조 버튼은 위, 생성 중엔 보내기 자리에 멈추기 */
function Composer({ streaming }: { streaming: boolean }) {
  return (
    <div className="sticky bottom-0 border-t border-border bg-background">
      <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 pt-3 pb-6 lg:px-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="chip" disabled={streaming}>
            힌트
          </Button>
          <Button variant="outline" size="chip" disabled={streaming}>
            추천 답변
          </Button>
          <Button variant="ghost" size="chip" className="ml-auto text-ink-2">
            면접 종료
          </Button>
        </div>
        <div className="flex items-end gap-2">
          <label htmlFor="reply" className="sr-only">
            답변 입력
          </label>
          <Textarea
            id="reply"
            rows={1}
            placeholder={streaming ? "면접관이 질문하는 중이에요" : "답변을 입력하세요"}
            disabled={streaming}
            className="min-h-13 resize-none rounded-md bg-card px-4 py-3 type-input md:type-input"
          />
          {streaming ? (
            <Button size="icon-lg" variant="outline" aria-label="응답 멈추기">
              <Square className="fill-current" />
            </Button>
          ) : (
            <Button size="icon-lg" aria-label="답변 보내기">
              <ArrowUp />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
