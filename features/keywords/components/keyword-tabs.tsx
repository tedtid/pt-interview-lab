"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type KeywordRow = { id: string; name: string; tier: "S" | "A" | "B"; studied: boolean };

const TIERS = ["S", "A", "B"] as const;

/** F-KW-01 등급 탭 + 진도 + 학습 체크 표시 */
export function KeywordTabs({ rows }: { rows: KeywordRow[] }) {
  return (
    <Tabs defaultValue="S" className="gap-4">
      <TabsList className="grid h-11 w-full grid-cols-3 bg-track sm:w-80">
        {TIERS.map((t) => {
          const list = rows.filter((r) => r.tier === t);
          const done = list.filter((r) => r.studied).length;
          return (
            <TabsTrigger key={t} value={t} className="h-full gap-1.5 type-label text-ink-2 data-active:text-foreground">
              {t}급
              <span className="type-number type-micro text-muted-foreground">
                {done}/{list.length}
              </span>
            </TabsTrigger>
          );
        })}
      </TabsList>
      {TIERS.map((t) => {
        const list = rows.filter((r) => r.tier === t);
        const done = list.filter((r) => r.studied).length;
        return (
          <TabsContent key={t} value={t} className="flex flex-col gap-3">
            <p className="type-caption text-muted-foreground">
              {t}급 키워드 {list.length}개 중 <span className="type-number">{done}</span>개를 외웠어요.
            </p>
            <ul className="divide-y divide-border rounded-xl border border-border bg-card">
              {list.map((r) => (
                <li key={r.id}>
                  <Link href={`/keywords/${r.id}`} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 hover:bg-muted">
                    <span className="type-label">{r.name}</span>
                    {r.studied ? (
                      <span className="flex items-center gap-1 type-caption font-semibold text-primary">
                        <CircleCheck className="size-4" aria-hidden="true" />
                        외웠어요
                      </span>
                    ) : (
                      <span className="type-caption text-muted-foreground">학습 전</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
