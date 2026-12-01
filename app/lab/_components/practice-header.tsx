import { ChevronLeft, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** 연습 화면 공통 헤더: 뒤로 / 상태 + 키워드 / (선택) 타이머 */
export function PracticeHeader({
  meta,
  title,
  remainingSec,
}: {
  meta: string;
  title: string;
  remainingSec?: number;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 lg:px-6 lg:py-3">
        <Button variant="ghost" size="icon" aria-label="이전 화면으로" asChild>
          <a href="/lab">
            <ChevronLeft />
          </a>
        </Button>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="type-micro text-muted-foreground">{meta}</span>
          <h1 className="truncate type-label text-foreground lg:type-heading">{title}</h1>
        </div>
        {remainingSec !== undefined && <TimerBadge remainingSec={remainingSec} />}
      </div>
    </header>
  );
}

function TimerBadge({ remainingSec }: { remainingSec: number }) {
  const warn = remainingSec <= 5 * 60;
  const mm = String(Math.floor(remainingSec / 60)).padStart(2, "0");
  const ss = String(remainingSec % 60).padStart(2, "0");
  const m = Math.floor(remainingSec / 60);
  const s = remainingSec % 60;
  return (
    <div
      role="timer"
      aria-label={`남은 준비 시간 ${m}분 ${s}초`}
      className={cn(
        "flex h-11 items-center gap-1.5 rounded-md px-3 type-number",
        warn ? "bg-warn-soft text-warn" : "bg-card text-foreground"
      )}
    >
      <Timer className="size-4" aria-hidden="true" />
      <span className="text-base lg:text-lg">
        {mm}:{ss}
      </span>
      {warn && <span className="sr-only">시간이 5분 이하로 남았어요</span>}
    </div>
  );
}
