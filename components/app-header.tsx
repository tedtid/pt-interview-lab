import Link from "next/link";
import { Suspense } from "react";
import { ActiveNav, NavLinks } from "./app-header-nav";

/** 모바일: 로고 + 내 정보 / PC: 상단 메뉴 (ui-guide patterns.md 8절) */
export function AppHeader() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 lg:gap-6 lg:px-6">
        <Link href="/" className="py-2 type-heading">
          면접 리허설
        </Link>
        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNav />
        </Suspense>
      </div>
    </header>
  );
}
