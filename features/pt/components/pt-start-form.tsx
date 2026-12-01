"use client";

import { useActionState, useState } from "react";
import { FormMessage } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { startPtSession } from "../actions";

type KeywordOption = { id: string; name: string; tier: "S" | "A" | "B" };

/** F-PT-01 키워드(또는 랜덤) + 모드 선택 */
export function PtStartForm({ keywords, defaultKeyword }: { keywords: KeywordOption[]; defaultKeyword?: string }) {
  const [state, action, pending] = useActionState(startPtSession, undefined);
  const [mode, setMode] = useState<"REAL" | "PRACTICE">("PRACTICE");

  return (
    <form action={action} className="flex flex-col gap-8">
      <FormMessage message={state?.error} />

      <div className="flex flex-col gap-2">
        <label htmlFor="keywordId" className="type-label">
          키워드
        </label>
        <select
          id="keywordId"
          name="keywordId"
          defaultValue={defaultKeyword ?? ""}
          className="h-12 rounded-lg border border-input bg-card px-3.5 type-input"
        >
          <option value="">랜덤 (S급 위주)</option>
          {(["S", "A", "B"] as const).map((t) => (
            <optgroup key={t} label={`${t}급`}>
              {keywords
                .filter((k) => k.tier === t)
                .map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 type-label">연습 방식</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ModeOption value="PRACTICE" checked={mode === "PRACTICE"} onSelect={setMode} title="연습 모드" desc="시간 제한 없이 천천히" />
          <ModeOption value="REAL" checked={mode === "REAL"} onSelect={setMode} title="실전 모드" desc="지문 선택 1분, 준비 20분. 시간이 끝나면 자동 제출" />
        </div>
      </fieldset>

      {mode === "PRACTICE" && (
        <div className="flex items-center gap-3">
          <Checkbox id="single" name="single" />
          <label htmlFor="single" className="type-caption text-ink-2">
            지문 2개 중 고르지 않고 바로 시작
          </label>
        </div>
      )}

      <Button type="submit" size="lg" disabled={pending} className="sm:self-start">
        {pending ? "지문을 준비하고 있어요" : "연습 시작"}
      </Button>
    </form>
  );
}

function ModeOption({
  value,
  checked,
  onSelect,
  title,
  desc,
}: {
  value: "REAL" | "PRACTICE";
  checked: boolean;
  onSelect: (v: "REAL" | "PRACTICE") => void;
  title: string;
  desc: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-20 cursor-pointer items-start gap-3 rounded-xl border p-4",
        checked ? "border-primary bg-brand-soft" : "border-input bg-card hover:bg-muted"
      )}
    >
      <input type="radio" name="mode" value={value} checked={checked} onChange={() => onSelect(value)} className="mt-1 size-4 accent-primary" />
      <span className="flex flex-col gap-1">
        <span className="type-label">{title}</span>
        <span className="type-caption text-ink-2">{desc}</span>
      </span>
    </label>
  );
}
