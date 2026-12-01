import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { deleteEssay, startEssayInterview } from "@/features/essay/actions";
import { EssayForm } from "@/features/essay/components/essay-form";
import { getEssay } from "@/features/essay/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "에세이 수정" };

export default async function EditEssayPage({ params }: PageProps<"/essays/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const essay = await getEssay(user.id, id);
  if (!essay) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="type-display">에세이</h1>
        <form action={startEssayInterview.bind(null, essay.id)}>
          <Button type="submit">이 에세이로 면접 시작</Button>
        </form>
      </header>
      <EssayForm essayId={essay.id} initial={{ question: essay.question, answer: essay.answer }} />
      <form action={deleteEssay.bind(null, essay.id)} className="border-t border-border pt-6">
        <Button type="submit" variant="ghost" className="text-destructive hover:text-destructive">
          에세이 삭제
        </Button>
        <p className="mt-1 type-micro text-muted-foreground">삭제해도 이 에세이로 한 면접 기록은 남아요.</p>
      </form>
    </main>
  );
}
