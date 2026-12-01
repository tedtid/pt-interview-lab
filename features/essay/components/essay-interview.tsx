"use client";

import { useState } from "react";
import { InterviewChat } from "@/components/practice/interview-chat";
import { PracticeHeader } from "@/components/practice/practice-header";
import { SummaryView } from "@/components/practice/summary-view";
import { Transcript } from "@/components/practice/transcript";
import { Button } from "@/components/ui/button";
import { endEssayInterview, replyEssay, retryEssay } from "../actions";
import { MAX_ESSAY_QUESTIONS } from "../prompts";
import type { EssaySessionView } from "../queries";

/** F-ES-02~05 에세이 면접: PT 꼬리 질문과 같은 대화 컴포넌트 */
export function EssayInterview({ s }: { s: EssaySessionView }) {
  const [showEssay, setShowEssay] = useState(false);
  const done = s.status === "COMPLETED";

  return (
    <div className="flex min-h-dvh flex-col">
      <PracticeHeader meta={done ? "에세이 면접 · 완료" : "에세이 면접"} title={s.essay.question} width="max-w-3xl" />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 lg:px-6">
        {done && s.summary && <SummaryView summary={s.summary} retryAction={retryEssay.bind(null, s.id)} />}

        <div className="flex flex-col gap-2">
          <Button variant="ghost" size="sm" className="self-start px-0 text-primary" aria-expanded={showEssay} onClick={() => setShowEssay((v) => !v)}>
            {showEssay ? "내 에세이 접기" : "내 에세이 보기"}
          </Button>
          {showEssay && (
            <section className="flex flex-col gap-2 rounded-xl bg-muted p-5">
              <h2 className="type-label">{s.essay.question}</h2>
              <p className="whitespace-pre-wrap type-body text-ink-2">{s.essay.answer}</p>
            </section>
          )}
        </div>

        {s.status === "FOLLOW_UP" ? (
          <InterviewChat
            title="면접 대화"
            sessionId={s.id}
            turns={s.turns}
            maxQuestions={MAX_ESSAY_QUESTIONS}
            assists={s.assists}
            onSend={(text) => replyEssay(s.id, text)}
            onRetry={() => replyEssay(s.id)}
            onEnd={() => endEssayInterview(s.id)}
          />
        ) : (
          <div className="pb-10">
            <Transcript title="면접 대화" turns={s.turns} assists={s.assists} />
          </div>
        )}
      </main>
    </div>
  );
}
