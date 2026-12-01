"use client";

import { Lightbulb, MessageSquareQuote, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export type AssistKind = "HINT" | "RECOMMEND";
const TITLE: Record<AssistKind, string> = { HINT: "힌트", RECOMMEND: "추천 답변" };

/**
 * 힌트·추천 답변 (ui-guide patterns.md 4절)
 * 누를 때만 생성. 같은 질문에서는 저장된 내용을 다시 보여 줌. 처음 열 때 "기록에 표시돼요" 안내.
 */
export function useAssist(sessionId: string) {
  const [open, setOpen] = useState<{ kind: AssistKind; turnId: string | null } | null>(null);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "streaming" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const cache = useRef(new Map<string, string>());

  async function request(kind: AssistKind, turnId: string | null, draft: string, initial?: string) {
    setOpen({ kind, turnId });
    const key = `${kind}:${turnId ?? "answer"}`;
    const cached = cache.current.get(key) ?? initial;
    if (cached) {
      setText(cached);
      setStatus("done");
      return;
    }
    setText("");
    setError("");
    setStatus("loading");
    try {
      const res = await fetch(`/api/practice/${sessionId}/assist`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, turnId, draft }),
      });
      if (!res.ok || !res.body) {
        setError((await res.text()) || "도움을 받지 못했어요. 다시 시도해 주세요.");
        setStatus("error");
        return;
      }
      setStatus("streaming");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setText(full);
      }
      cache.current.set(key, full);
      setStatus("done");
    } catch {
      setError("연결이 끊겼어요. 다시 시도해 주세요.");
      setStatus("error");
    }
  }

  return { open, text, status, error, request, close: () => setOpen(null) };
}

export function AssistPanel({ state, onRetry }: { state: ReturnType<typeof useAssist>; onRetry: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  // 처음 한 번만 안내 (이 화면을 연 동안에는 계속 보임)
  const [seenNotice] = useState(() => typeof window !== "undefined" && localStorage.getItem("assist-notice") === "1");
  useEffect(() => {
    if (!state.open) return;
    headingRef.current?.focus();
    localStorage.setItem("assist-notice", "1");
  }, [state.open]);

  if (!state.open) return null;
  const Icon = state.open.kind === "HINT" ? Lightbulb : MessageSquareQuote;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-foreground/20 sm:items-center" onClick={state.close}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assist-title"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && state.close()}
        className="flex max-h-[80dvh] w-full max-w-lg flex-col gap-3 rounded-t-xl bg-card p-5 shadow-lg sm:rounded-xl"
      >
        <div className="flex items-center gap-2">
          <Icon className="size-5 text-primary" aria-hidden="true" />
          <h2 id="assist-title" ref={headingRef} tabIndex={-1} className="type-heading outline-none">
            {TITLE[state.open.kind]}
          </h2>
          <Button variant="ghost" size="icon" className="ml-auto" aria-label="닫기" onClick={state.close}>
            <X />
          </Button>
        </div>
        {!seenNotice && <p className="rounded-sm bg-muted px-3 py-2 type-micro text-ink-2">도움을 받으면 연습 기록에 표시돼요.</p>}
        <div className="min-h-24 overflow-y-auto" aria-live="polite" aria-busy={state.status === "loading" || state.status === "streaming"}>
          {state.status === "loading" && <p className="type-caption text-muted-foreground">{TITLE[state.open.kind]}을(를) 준비하고 있어요</p>}
          {state.status === "error" ? (
            <div className="flex flex-col gap-3">
              <p className="type-caption text-destructive">{state.error}</p>
              <Button variant="outline" size="sm" className="self-start" onClick={onRetry}>
                다시 시도
              </Button>
            </div>
          ) : (
            <p className="whitespace-pre-wrap type-body text-ink-2">{state.text}</p>
          )}
        </div>
      </section>
    </div>
  );
}
