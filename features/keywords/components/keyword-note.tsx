"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { saveKeywordMemo, setKeywordStudied } from "../actions";

type SaveState = "idle" | "saving" | "saved" | "error";

/** F-KW-03 메모(자동 저장) + F-KW-04 학습 체크 */
export function KeywordNote({ keywordId, initialMemo, initialStudied }: { keywordId: string; initialMemo: string; initialStudied: boolean }) {
  const [memo, setMemo] = useState(initialMemo);
  const [studied, setStudied] = useState(initialStudied);
  const [state, setState] = useState<SaveState>("idle");
  const [, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setState("saving");
    timer.current = setTimeout(() => {
      saveKeywordMemo(keywordId, memo).then(
        () => setState("saved"),
        () => setState("error")
      );
    }, 800);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [memo, keywordId]);

  return (
    <section aria-labelledby="note-title" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Checkbox
          id="studied"
          checked={studied}
          onCheckedChange={(v) => {
            const next = v === true;
            setStudied(next);
            startTransition(() => {
              setKeywordStudied(keywordId, next).catch(() => setStudied(!next));
            });
          }}
        />
        <label htmlFor="studied" className="type-label">
          외웠어요
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <label id="note-title" htmlFor="memo" className="type-label">
          내 메모
        </label>
        <Textarea
          id="memo"
          value={memo}
          maxLength={2000}
          rows={5}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="외울 포인트나 내 경험과 연결할 내용을 적어 두세요"
          aria-describedby="memo-status"
          className="resize-y rounded-md bg-card p-4 type-input md:type-input"
        />
        <p id="memo-status" aria-live="polite" className="type-micro text-muted-foreground">
          {state === "saving" && "저장하는 중이에요"}
          {state === "saved" && "자동 저장됨"}
          {state === "error" && <span className="text-destructive">저장하지 못했어요. 잠시 후 다시 입력해 주세요.</span>}
        </p>
      </div>
    </section>
  );
}
