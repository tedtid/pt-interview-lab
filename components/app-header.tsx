"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/pt/new", match: "/pt", label: "PT 연습" },
  { href: "/essays", match: "/essay", label: "에세이 면접" },
  { href: "/keywords", match: "/keywords", label: "키워드" },
  { href: "/history", match: "/history", label: "기록" },
];

/** 모바일: 로고 + 내 정보 / PC: 상단 메뉴 (ui-guide patterns.md 8절) */
export function AppHeader() {
  const pathname = usePathname();
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 lg:gap-6 lg:px-6">
        <Link href="/" className="py-2 type-heading">
          면접 리허설
        </Link>
        <nav aria-label="주 메뉴" className="hidden gap-1 lg:flex">
          {NAV.map((n) => {
            const active = pathname.startsWith(n.match);
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-sm px-3 py-2.5 type-label",
                  active ? "bg-brand-soft text-primary" : "font-medium text-ink-2 hover:bg-muted"
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/me"
          aria-label="내 정보"
          aria-current={pathname.startsWith("/me") ? "page" : undefined}
          className="ml-auto flex size-11 items-center justify-center rounded-full text-foreground hover:bg-muted"
        >
          <CircleUserRound className="size-6" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
