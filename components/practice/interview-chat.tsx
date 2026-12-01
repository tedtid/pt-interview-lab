"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AssistPanel, useAssist } from "./assist-panel";

export type ChatTurn = { id: string; role: "INTERVIEWER" | "USER"; content: string; feedback: string | null };
export type AssistRecord = { turnId: string | null; kind: "HINT" | "RECOMMEND"; content: string };
type Result = { ok: true } | { ok: false; error: string };

/**
 * 꼬리 질문·에세이 면접 대화 (ui-guide patterns.md 3절, domain.md)
 * 면접관 왼쪽 / 나 오른쪽, 입력창 하단 고정, 턴 수 n / max
 */
export function InterviewChat({
  sessionId,
  turns,
  maxQuestions,
  assists,
  onSend,
  onRetry,
  onEnd,
  title = "꼬리 질문",
}: {
  title?: string;
  sessionId: string;
  turns: ChatTurn[];
  maxQuestions: number;
  assists: AssistRecord[];
  onSend: (text: string) => Promise<Result>;
  onRetry: () => Promise<Result>;
  onEnd: () => Promise<Result>;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [ending, startEnding] = useTransition();
  const assist = useAssist(sessionId);
  const bottomRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  const asked = turns.filter((t) => t.role === "INTERVIEWER").length;
  const last = turns.at(-1);
  const waitingForQuestion = last?.role === "USER";
  const currentQuestion = last?.role === "INTERVIEWER" ? last : null;

  useEffect(() => {
    const onScroll = () => {
      atBottom.current = window.innerHeight + window.scrollY >= document.body.scrollHeight - 200;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (atBottom.current) bottomRef.current?.scrollIntoView({ block: "end" });
  }, [turns.length, pending]);

  function send() {
    const text = draft.trim();
    if (!text) return;
    setError("");
    startTransition(async () => {
      const r = await onSend(text);
      if (r.ok) setDraft("");
      else setError(r.error);
    });
  }

  function retry() {
    setError("");
    startTransition(async () => {
      const r = await onRetry();
      if (!r.ok) setError(r.error);
    });
  }

  const busy = pending || ending;
  const stored = (kind: "HINT" | "RECOMMEND") => assists.find((a) => a.kind === kind && a.turnId === currentQuestion?.id)?.content;

  return (
    <section aria-labelledby="chat-title" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <h2 id="chat-title" className="type-heading">
          {title}
        </h2>
        <span className="type-number type-caption text-muted-foreground">
          {asked} / {maxQuestions}
        </span>
      </div>

      <ol className="flex flex-col gap-3" aria-live="polite">
        {turns.map((t) =>
          t.role === "INTERVIEWER" ? (
            <li key={t.id} className="flex max-w-md flex-col gap-1.5">
              <span className="type-micro text-muted-foreground">면접관</span>
              <div className="flex flex-col gap-2 rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3">
                {t.feedback && <p className="border-b border-border pb-2 type-caption text-muted-foreground">{t.feedback}</p>}
                <p className="type-body">{t.content}</p>
              </div>
            </li>
          ) : (
            <li key={t.id} className="flex max-w-md flex-col self-end">
              <span className="sr-only">내 답변</span>
              <p className="whitespace-pre-wrap rounded-xl rounded-tr-sm bg-primary px-4 py-3 type-body text-primary-foreground">{t.content}</p>
            </li>
          )
        )}
        {(pending || waitingForQuestion) && (
          <li className="flex max-w-md flex-col gap-1.5">
            <span className="type-micro text-muted-foreground">면접관</span>
            <p className="rounded-xl rounded-tl-sm border border-border bg-card px-4 py-3 type-caption text-muted-foreground">
              {pending ? "다음 질문을 준비하고 있어요" : "질문을 받지 못했어요."}
            </p>
          </li>
        )}
      </ol>
      <div ref={bottomRef} />

      {asked === maxQuestions && currentQuestion && (
        <p className="type-caption text-muted-foreground">마지막 질문이에요. 답하면 종합 피드백을 받아요.</p>
      )}

      <div className="sticky bottom-0 -mx-4 border-t border-border bg-background px-4 pt-3 pb-6 lg:-mx-6 lg:px-6">
        {error && (
          <p role="alert" className="mb-2 flex flex-wrap items-center gap-2 type-caption text-destructive">
            {error}
            {waitingForQuestion && (
              <Button variant="outline" size="chip" onClick={retry} disabled={busy}>
                다시 시도
              </Button>
            )}
          </p>
        )}
        {!error && waitingForQuestion && !pending && (
          <div className="mb-2">
            <Button variant="outline" size="chip" onClick={retry}>
              질문 다시 받기
            </Button>
          </div>
        )}
        <div className="mb-2 flex items-center gap-2">
          <Button variant="outline" size="chip" disabled={!currentQuestion || busy} onClick={() => assist.request("HINT", currentQuestion!.id, draft, stored("HINT"))}>
            힌트
          </Button>
          <Button variant="outline" size="chip" disabled={!currentQuestion || busy} onClick={() => assist.request("RECOMMEND", currentQuestion!.id, draft, stored("RECOMMEND"))}>
            추천 답변
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="chip" className="ml-auto text-ink-2" disabled={busy}>
                면접 종료
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>면접을 종료할까요?</AlertDialogTitle>
                <AlertDialogDescription>종료하면 종합 피드백을 받고, 더 답변할 수 없어요.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>계속하기</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() =>
                    startEnding(async () => {
                      const r = await onEnd();
                      if (!r.ok) setError(r.error);
                    })
                  }
                >
                  종료하기
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <div className="flex items-end gap-2">
          <label htmlFor="reply" className="sr-only">
            답변 입력
          </label>
          <Textarea
            id="reply"
            rows={2}
            value={draft}
            maxLength={2000}
            disabled={!currentQuestion || busy}
            placeholder={busy ? (ending ? "종합 피드백을 정리하고 있어요" : "면접관이 질문을 준비하고 있어요") : "답변을 입력하세요"}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                send();
              }
            }}
            className="max-h-48 min-h-13 resize-none rounded-md bg-card px-4 py-3 type-input md:type-input"
          />
          <Button size="icon-lg" aria-label="답변 보내기" onClick={send} disabled={!currentQuestion || busy || !draft.trim()}>
            <ArrowUp />
          </Button>
        </div>
      </div>

      <AssistPanel
        state={assist}
        onRetry={() => assist.open && assist.request(assist.open.kind, assist.open.turnId, draft)}
      />
    </section>
  );
}
