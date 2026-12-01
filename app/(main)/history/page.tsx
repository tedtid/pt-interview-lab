import type { Metadata } from "next";
import { HistoryList } from "@/features/history/components/history-list";
import { toHistoryItem } from "@/features/history/format";
import { listHistory } from "@/features/history/queries";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "기록" };

export default async function HistoryPage() {
  const user = await requireUser();
  const rows = await listHistory(user.id);
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="type-display">연습 기록</h1>
        <p className="type-body text-muted-foreground">끝낸 연습은 다시 보고, 진행 중인 연습은 이어서 할 수 있어요.</p>
      </header>
      <HistoryList items={rows.map(toHistoryItem)} />
    </main>
  );
}
