"use client";

import { Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { PracticeHeader } from "../_components/practice-header";
import { draftAnswer, passage } from "../_mock";

const MAX = 2000;

export function PtAnswer() {
  const [answer, setAnswer] = useState(draftAnswer);
  const [remaining, setRemaining] = useState(4 * 60 + 12);

  useEffect(() => {
    const id = setInterval(() => setRemaining((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const empty = answer.trim().length === 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader
        meta="PT 연습 · 실전 모드"
        title={passage.keywords.slice(0, 2).join(" · ")}
        remainingSec={remaining}
      />

      {/* 모바일: 지문 / 문제지 / 답변 탭 */}
      <div className="flex flex-1 flex-col lg:hidden">
        <Tabs defaultValue="answer" className="flex flex-1 flex-col gap-0">
          <div className="px-4 pt-3">
            <TabsList className="grid h-11 w-full grid-cols-3 bg-track">
              <TabsTrigger value="passage" className="h-full type-label">
                지문
              </TabsTrigger>
              <TabsTrigger value="sheet" className="h-full type-label">
                문제지
              </TabsTrigger>
              <TabsTrigger value="answer" className="h-full type-label">
                답변
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="passage" className="px-4 py-4">
            <PassageArticle />
          </TabsContent>
          <TabsContent value="sheet" className="px-4 py-4">
            <QuestionSheet />
          </TabsContent>
          <TabsContent value="answer" className="flex flex-col px-4 py-4">
            <AnswerField id="answer-m" value={answer} onChange={setAnswer} rows={14} />
          </TabsContent>
        </Tabs>
        <div className="sticky bottom-0 border-t border-border bg-background px-4 pt-3 pb-6">
          <ActionBar disabled={empty} />
        </div>
      </div>

      {/* PC: 좌 = 읽을 것, 우 = 쓸 것 */}
      <main className="mx-auto hidden w-full max-w-7xl flex-1 grid-cols-2 items-start gap-6 px-6 py-6 lg:grid">
        <div className="flex flex-col gap-4">
          <PassageArticle />
          <QuestionSheet />
        </div>
        <section
          aria-label="발표 내용 작성"
          className="sticky top-24 flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
        >
          <AnswerField id="answer-d" value={answer} onChange={setAnswer} rows={16} />
          <ActionBar disabled={empty} />
        </section>
      </main>
    </div>
  );
}

function PassageArticle() {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 lg:p-7">
      <span className="type-micro text-muted-foreground">연습용으로 생성된 가상 지문</span>
      <h2 className="type-title text-balance">{passage.title}</h2>
      <div className="flex max-w-prose flex-col gap-3">
        {passage.paragraphs.map((p) => (
          <p key={p.slice(0, 12)} className="type-body text-ink-2">
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}

function QuestionSheet() {
  return (
    <section
      aria-labelledby="sheet-title"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 lg:p-7"
    >
      <h2 id="sheet-title" className="type-heading">
        문제지
      </h2>
      <ol className="flex list-decimal flex-col gap-2 pl-5 type-body">
        {passage.conditions.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <span className="type-caption font-semibold text-muted-foreground">제시 키워드</span>
        {passage.keywords.map((k) => (
          <span key={k} className="rounded-full bg-brand-soft px-3 py-1 type-caption font-medium text-primary">
            {k}
          </span>
        ))}
      </div>
    </section>
  );
}

function AnswerField({
  id,
  value,
  onChange,
  rows,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  rows: number;
}) {
  const near = value.length > MAX * 0.9;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="type-label">
        발표 내용
      </label>
      <Textarea
        id={id}
        value={value}
        maxLength={MAX}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={`${id}-meta`}
        className="field-sizing-fixed resize-none rounded-md bg-card p-4 type-input md:type-input"
      />
      <div id={`${id}-meta`} className="flex justify-between type-micro text-muted-foreground">
        <span>자동 저장됨</span>
        <span className={near ? "type-number text-warn" : "type-number"}>
          {value.length.toLocaleString()} / {MAX.toLocaleString()}
        </span>
      </div>
    </div>
  );
}

function ActionBar({ disabled }: { disabled: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Button variant="outline">
          <Lightbulb aria-hidden="true" />
          힌트
        </Button>
        <Button className="flex-1" disabled={disabled}>
          제출하고 평가받기
        </Button>
      </div>
      {disabled && (
        <p className="type-micro text-muted-foreground">발표 내용을 입력하면 제출할 수 있어요.</p>
      )}
    </div>
  );
}
