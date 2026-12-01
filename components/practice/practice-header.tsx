import { ChevronLeft } from "lucide-react";
import Link from "next/link";

/** 연습 화면 헤더: 다른 메뉴 없이 집중 (patterns.md 8절). 나가도 답변은 저장됨 */
export function PracticeHeader({ meta, title, right, width = "max-w-7xl" }: { meta: string; title: string; right?: React.ReactNode; width?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className={`mx-auto flex ${width} items-center gap-2 px-3 py-2 lg:px-6`}>
        <Link href="/" aria-label="홈으로 (답변은 저장돼요)" className="flex size-11 items-center justify-center rounded-full hover:bg-muted">
          <ChevronLeft className="size-6" aria-hidden="true" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="type-micro text-muted-foreground">{meta}</span>
          <h1 className="truncate type-label">{title}</h1>
        </div>
        {right}
      </div>
    </header>
  );
}
