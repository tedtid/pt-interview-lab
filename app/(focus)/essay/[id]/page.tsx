import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EssayInterview } from "@/features/essay/components/essay-interview";
import { getEssaySession } from "@/features/essay/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "에세이 면접" };

export default async function EssaySessionPage({ params }: PageProps<"/essay/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const s = await getEssaySession(user.id, id);
  if (!s) notFound();
  return <EssayInterview s={s} />;
}
