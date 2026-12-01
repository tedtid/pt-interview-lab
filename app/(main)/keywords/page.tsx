import type { Metadata } from "next";
import { listKeywords } from "@/features/content/queries";
import { KeywordTabs } from "@/features/keywords/components/keyword-tabs";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "키워드" };

export default async function KeywordsPage() {
  const user = await requireUser();
  const [keywords, notes] = await Promise.all([
    listKeywords(),
    prisma.keywordNote.findMany({ where: { userId: user.id, studied: true }, select: { keywordId: true } }),
  ]);
  const studied = new Set(notes.map((n) => n.keywordId));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="type-display">키워드</h1>
        <p className="type-body text-muted-foreground">PT 면접에 자주 나오는 주제를 정리해 두었어요.</p>
      </header>
      <KeywordTabs rows={keywords.map((k) => ({ id: k.id, name: k.name, tier: k.tier, studied: studied.has(k.id) }))} />
    </main>
  );
}
