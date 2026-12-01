import type { Metadata } from "next";
import { NewPassage } from "@/features/content/components/new-passage";
import { listKeywords } from "@/features/content/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "새 지문 만들기" };

export default async function NewPassagePage() {
  await requireUser();
  const keywords = await listKeywords();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="type-display">새 지문 만들기</h1>
        <p className="type-body text-muted-foreground">키워드를 고르면 연습용 기사형 지문을 만들어요.</p>
      </header>
      <NewPassage keywords={keywords.map((k) => ({ id: k.id, name: k.name, tier: k.tier }))} />
    </main>
  );
}
