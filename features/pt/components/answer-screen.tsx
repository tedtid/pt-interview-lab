"use client";

import { Lightbulb, MessageSquareQuote } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { FormMessage } from "@/components/form-field";
import { AssistPanel, useAssist } from "@/components/practice/assist-panel";
import { Countdown } from "@/components/practice/countdown";
import { PracticeHeader } from "@/components/practice/practice-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { PassageView } from "@/features/content/queries";
import { saveDraft, submitAnswer } from "../actions";
import { MAX_ANSWER_LENGTH } from "../schemas";
import { PassageArticle, QuestionSheet } from "./passage-parts";

/** F-PT-03 지문·문제지, F-PT-04 답변 작성(자동 저장, 실전 20분), F-PT-07 힌트, F-PT-08 추천 답변 */
export function AnswerScreen({
  sessionId,
  passage,
  mode,
  deadline,
  initialDraft,
  storedHint,
  storedRecommend,
}: {
  sessionId: string;
  passage: PassageView;
  mode: "REAL" | "PRACTICE";
  deadline: string | null;
  initialDraft: string;
  storedHint?: string;
  storedRecommend?: string;
}) {
  const [answer, setAnswer] = useState(initialDraft);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const assist = useAssist(sessionId);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(initialDraft);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // 자동 임시 저장 (1초 디바운스)
  function onChange(value: string) {
    setAnswer(value);
    latest.current = value;
    setSaveState("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveDraft(sessionId, value).then((r) => setSaveState(r.ok ? "saved" : "error"), () => setSaveState("error"));
    }, 1000);
  }

  const submit = useCallback(
    (auto = false) =>
      start(async () => {
        setError("");
        const r = await submitAnswer(sessionId, latest.current, { auto });
        if (!r.ok) setError(r.error);
      }),
    [sessionId]
  );
  const onExpire = useCallback(() => submit(true), [submit]);

  const empty = answer.trim().length === 0;
  const near = answer.length > MAX_ANSWER_LENGTH * 0.9;

  const field = (id: string, rows: number) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="type-label">
        발표 내용
      </label>
      <Textarea
        id={id}
        value={answer}
        maxLength={MAX_ANSWER_LENGTH}
        rows={rows}
        disabled={pending}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={`${id}-meta`}
        className="field-sizing-fixed resize-none rounded-md bg-card p-4 type-input md:type-input"
      />
      <div id={`${id}-meta`} className="flex justify-between type-micro text-muted-foreground">
        <span aria-live="polite">
          {saveState === "saving" ? "저장하는 중이에요" : saveState === "error" ? <span className="text-destructive">저장하지 못했어요</span> : "자동 저장됨"}
        </span>
        <span className={near ? "type-number text-warn" : "type-number"}>
          {answer.length.toLocaleString()} / {MAX_ANSWER_LENGTH.toLocaleString()}
        </span>
      </div>
    </div>
  );

  const actions = (
    <div className="flex flex-col gap-2">
      {pending && (
        <p role="status" className="type-caption text-muted-foreground">
          답변을 평가하고 있어요 (보통 10초 안팎)
        </p>
      )}
      <FormMessage message={error} />
      <div className="flex gap-2">
        <Button variant="outline" size="chip" disabled={pending} onClick={() => assist.request("HINT", null, answer, storedHint)}>
          <Lightbulb aria-hidden="true" />
          힌트
        </Button>
        <Button variant="outline" size="chip" disabled={pending} onClick={() => assist.request("RECOMMEND", null, answer, storedRecommend)}>
          <MessageSquareQuote aria-hidden="true" />
          추천 답변
        </Button>
      </div>
      <Button disabled={pending || empty} onClick={() => submit(false)}>
        {pending ? "평가하는 중이에요" : "제출하고 평가받기"}
      </Button>
      {empty && !pending && <p className="type-micro text-muted-foreground">발표 내용을 입력하면 제출할 수 있어요.</p>}
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader
        meta={`PT 연습 · ${mode === "REAL" ? "실전 모드" : "연습 모드"}`}
        title={passage.keywordNames.join(" · ")}
        right={mode === "REAL" && deadline ? <Countdown deadline={deadline} label="남은 준비 시간" onExpire={onExpire} /> : undefined}
      />

      {/* 모바일: 지문 / 문제지 / 답변 탭 */}
      <div className="flex flex-1 flex-col lg:hidden">
        <Tabs defaultValue={initialDraft ? "answer" : "passage"} className="flex flex-1 flex-col gap-0">
          <div className="px-4 pt-3">
            <TabsList className="grid w-full grid-cols-3 bg-track">
              <TabsTrigger value="passage" className="type-label">
                지문
              </TabsTrigger>
              <TabsTrigger value="sheet" className="type-label">
                문제지
              </TabsTrigger>
              <TabsTrigger value="answer" className="type-label">
                답변
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="passage" className="px-4 py-5">
            <PassageArticle p={passage} />
          </TabsContent>
          <TabsContent value="sheet" className="px-4 py-5">
            <QuestionSheet p={passage} />
          </TabsContent>
          <TabsContent value="answer" className="px-4 py-5">
            {field("answer-m", 14)}
          </TabsContent>
        </Tabs>
        <div className="sticky bottom-0 border-t border-border bg-background px-4 pt-3 pb-6">{actions}</div>
      </div>

      {/* PC: 좌 = 읽을 것, 우 = 쓸 것. 카드 없이 간격으로 구분 */}
      <main className="mx-auto hidden w-full max-w-7xl flex-1 grid-cols-2 items-start gap-12 px-6 py-8 lg:grid">
        <div className="flex flex-col gap-8">
          <PassageArticle p={passage} />
          <QuestionSheet p={passage} />
        </div>
        <section aria-label="발표 내용 작성" className="sticky top-24 flex flex-col gap-4">
          {field("answer-d", 16)}
          {actions}
        </section>
      </main>

      <AssistPanel state={assist} onRetry={() => assist.open && assist.request(assist.open.kind, null, answer)} />
    </div>
  );
}
