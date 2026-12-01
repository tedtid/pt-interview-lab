"use client";

import { useState, useTransition } from "react";
import { FormMessage } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import type { PassageView } from "@/features/content/queries";
import { PassageArticle, QuestionSheet } from "@/features/pt/components/passage-parts";
import { generatePersonalPassage, practiceWithPassage } from "../actions";

type KeywordOption = { id: string; name: string; tier: "S" | "A" | "B" };

/** F-PT-10: 키워드 선택 → 생성 중 → 미리보기 + "나만 볼 수 있는 지문이에요" + [이 지문으로 연습] */
export function NewPassage({ keywords }: { keywords: KeywordOption[] }) {
  const [keywordId, setKeywordId] = useState(keywords[0]?.id ?? "");
  const [passage, setPassage] = useState<PassageView | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const generate = () =>
    start(async () => {
      setError("");
      const r = await generatePersonalPassage(keywordId);
      if (r.ok) setPassage(r.passage);
      else setError(r.error);
    });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="kw" className="type-label">
            키워드
          </label>
          <select id="kw" value={keywordId} onChange={(e) => setKeywordId(e.target.value)} disabled={pending} className="h-12 rounded-lg border border-input bg-card px-3.5 type-input">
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
        <FormMessage message={error} />
        {pending && (
          <p role="status" className="type-caption text-muted-foreground">
            지문을 만들고 있어요 (보통 5초 안팎)
          </p>
        )}
        <Button size="lg" onClick={generate} disabled={pending || !keywordId} className="sm:self-start">
          {passage ? "다른 지문 만들기" : "지문 만들기"}
        </Button>
      </div>

      {passage && (
        <section aria-label="만든 지문" className="flex flex-col gap-6 border-t border-border pt-6">
          <p className="rounded-md bg-brand-soft px-4 py-3 type-caption text-primary">나만 볼 수 있는 지문이에요. 기록에도 남아요.</p>
          <PassageArticle p={passage} />
          <QuestionSheet p={passage} />
          <div className="flex flex-wrap gap-2">
            <form action={practiceWithPassage.bind(null, passage.id, "PRACTICE")}>
              <Button type="submit" size="lg">
                이 지문으로 연습
              </Button>
            </form>
            <form action={practiceWithPassage.bind(null, passage.id, "REAL")}>
              <Button type="submit" size="lg" variant="outline">
                실전 모드로 연습
              </Button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
