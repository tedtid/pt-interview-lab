"use client";

import { useState, useTransition } from "react";
import { FormMessage } from "@/components/form-field";
import { InterviewChat } from "@/components/practice/interview-chat";
import { PracticeHeader } from "@/components/practice/practice-header";
import { SummaryView } from "@/components/practice/summary-view";
import { Button } from "@/components/ui/button";
import { endPtInterview, replyFollowUp, retryPt, startFollowUp } from "../actions";
import type { PtSessionView } from "../queries";
import { MAX_FOLLOW_UPS } from "../schemas";
import { EvaluationView } from "./evaluation-view";
import { PassageArticle, QuestionSheet } from "./passage-parts";

/** EVALUATED → FOLLOW_UP → COMPLETED (F-PT-05, 06, 09). 입력창은 꼬리 질문이 시작된 뒤에만 */
export function PtResult({ s }: { s: PtSessionView }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);

  const meta = s.status === "COMPLETED" ? "PT 연습 · 완료" : "PT 연습 · 평가";

  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader meta={meta} title={s.passage?.keywordNames.join(" · ") ?? "PT 연습"} width="max-w-3xl" />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 pt-6 lg:px-6 lg:pt-8">
        {s.status === "COMPLETED" && s.summary && <SummaryView summary={s.summary} retryAction={retryPt.bind(null, s.id)} />}

        {s.evaluation && <EvaluationView evaluation={s.evaluation} />}

        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="sm" className="self-start px-0 text-primary" aria-expanded={showAnswer} onClick={() => setShowAnswer((v) => !v)}>
            {showAnswer ? "내 발표 내용과 지문 접기" : "내 발표 내용과 지문 보기"}
          </Button>
          {showAnswer && (
            <div className="flex flex-col gap-6">
              <section className="flex flex-col gap-2">
                <h2 className="type-label">내 발표 내용</h2>
                <p className="max-w-prose whitespace-pre-wrap type-body text-ink-2">{s.answer || "(작성한 내용 없음)"}</p>
              </section>
              {s.passage && (
                <>
                  <PassageArticle p={s.passage} />
                  <QuestionSheet p={s.passage} />
                </>
              )}
            </div>
          )}
        </div>

        {s.status === "EVALUATED" && (
          <section className="flex flex-col gap-3 border-t border-border pt-6 pb-10">
            <h2 className="type-heading">꼬리 질문</h2>
            <p className="type-body text-ink-2">면접관이 발표 내용으로 질문을 최대 {MAX_FOLLOW_UPS}개 이어서 해요.</p>
            {pending && (
              <p role="status" className="type-caption text-muted-foreground">
                첫 질문을 준비하고 있어요
              </p>
            )}
            <FormMessage message={error} />
            <div className="flex flex-wrap gap-2">
              <Button
                size="lg"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    setError("");
                    const r = await startFollowUp(s.id);
                    if (!r.ok) setError(r.error);
                  })
                }
              >
                꼬리 질문 시작
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    setError("");
                    const r = await endPtInterview(s.id);
                    if (!r.ok) setError(r.error);
                  })
                }
              >
                바로 종합 피드백 받기
              </Button>
            </div>
          </section>
        )}

        {(s.status === "FOLLOW_UP" || (s.status === "COMPLETED" && s.turns.length > 0)) &&
          (s.status === "FOLLOW_UP" ? (
            <div className="border-t border-border pt-6">
              <InterviewChat
                sessionId={s.id}
                turns={s.turns}
                maxQuestions={MAX_FOLLOW_UPS}
                assists={s.assists}
                onSend={(text) => replyFollowUp(s.id, text)}
                onRetry={() => replyFollowUp(s.id)}
                onEnd={() => endPtInterview(s.id)}
              />
            </div>
          ) : (
            <section aria-labelledby="past-chat" className="flex flex-col gap-3 border-t border-border pt-6 pb-10">
              <h2 id="past-chat" className="type-heading">
                꼬리 질문 대화
              </h2>
              <ol className="flex flex-col gap-3">
                {s.turns.map((t) => (
                  <li key={t.id} className={t.role === "USER" ? "max-w-md self-end" : "max-w-md"}>
                    {t.role === "INTERVIEWER" ? (
                      <div className="flex flex-col gap-2 rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3">
                        {t.feedback && <p className="border-b border-border pb-2 type-caption text-muted-foreground">{t.feedback}</p>}
                        <p className="type-body">{t.content}</p>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap rounded-xl rounded-tr-sm bg-primary px-4 py-3 type-body text-primary-foreground">{t.content}</p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
      </main>
    </div>
  );
}
