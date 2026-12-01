"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type HistoryItem = {
  id: string;
  href: string;
  type: "PT" | "ESSAY";
  meta: string;
  title: string;
  value: string | null;
  inProgress: boolean;
};

const FILTERS = [
  { id: "all", label: "전체" },
  { id: "PT", label: "PT" },
  { id: "ESSAY", label: "에세이" },
] as const;

/** F-HIS-01 목록 + 유형 필터, F-HIS-04 이어 하기 */
export function HistoryList({ items }: { items: HistoryItem[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const shown = filter === "all" ? items : items.filter((i) => i.type === filter);

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="유형 필터" className="grid h-11 w-full grid-cols-3 gap-1 rounded-lg bg-track p-[3px] sm:w-80">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn("rounded-md type-label", filter === f.id ? "bg-background text-foreground shadow-sm" : "text-ink-2")}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="type-heading">아직 연습 기록이 없어요</p>
          <p className="type-body text-muted-foreground">첫 연습을 시작해 보세요.</p>
          <Button asChild>
            <Link href={filter === "ESSAY" ? "/essays" : "/pt/new"}>{filter === "ESSAY" ? "에세이 면접 시작" : "PT 연습 시작"}</Link>
          </Button>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {shown.map((i) => (
            <li key={i.id}>
              <Link href={i.href} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 hover:bg-muted">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="type-micro text-muted-foreground">{i.meta}</span>
                  <span className="truncate type-label">{i.title}</span>
                </span>
                {i.inProgress ? (
                  <span className="shrink-0 rounded-full bg-brand-soft px-2.5 py-1 type-micro font-semibold text-primary">이어 하기</span>
                ) : (
                  i.value && <span className="shrink-0 type-number type-caption">{i.value}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
