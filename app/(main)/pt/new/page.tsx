import type { Metadata } from "next";
import Link from "next/link";
import { listKeywords } from "@/features/content/queries";
import { PtStartForm } from "@/features/pt/components/pt-start-form";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "PT 연습 시작" };

/** F-PT-01 */
export default async function PtNewPage({ searchParams }: PageProps<"/pt/new">) {
  await requireUser();
  const { keyword } = await searchParams;
  const keywords = await listKeywords();
  const defaultKeyword = typeof keyword === "string" && keywords.some((k) => k.id === keyword) ? keyword : undefined;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="type-display">PT 연습</h1>
        <p className="type-body text-muted-foreground">기사형 지문을 읽고 발표 내용을 작성하면, 평가와 꼬리 질문을 받아요.</p>
      </header>
      <PtStartForm keywords={keywords.map((k) => ({ id: k.id, name: k.name, tier: k.tier }))} defaultKeyword={defaultKeyword} />
      <p className="type-caption text-muted-foreground">
        원하는 지문이 없나요?{" "}
        <Link href="/pt/passages/new" className="font-semibold text-primary underline-offset-4 hover:underline">
          새 지문 만들기
        </Link>
      </p>
    </main>
  );
}
