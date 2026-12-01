/**
 * 화면 로딩 상태 (ui-guide patterns.md 1절)
 * 짧은 로딩에서 깜빡이지 않게 300ms 뒤에 나타나고, 무엇을 기다리는지 문구로 알린다.
 */
export function PageLoading({ label = "불러오고 있어요" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col gap-4 opacity-0 [animation:fade-in_200ms_ease-out_300ms_forwards]"
    >
      <span className="type-caption text-muted-foreground">{label}</span>
      <div className="h-7 w-2/3 animate-pulse rounded-sm bg-track" />
      <div className="h-4 w-full animate-pulse rounded-sm bg-track" />
      <div className="h-4 w-5/6 animate-pulse rounded-sm bg-track" />
      <div className="h-4 w-4/6 animate-pulse rounded-sm bg-track" />
    </div>
  );
}
