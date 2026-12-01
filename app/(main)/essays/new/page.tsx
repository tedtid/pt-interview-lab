import type { Metadata } from "next";
import { EssayForm } from "@/features/essay/components/essay-form";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "에세이 등록" };

export default async function NewEssayPage() {
  await requireUser();
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <h1 className="type-display">에세이 등록</h1>
      <EssayForm essayId={null} />
    </main>
  );
}
