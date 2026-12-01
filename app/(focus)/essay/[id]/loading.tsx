import { PageLoading } from "@/components/page-loading";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 lg:px-6">
      <PageLoading label="연습을 불러오고 있어요" />
    </main>
  );
}
