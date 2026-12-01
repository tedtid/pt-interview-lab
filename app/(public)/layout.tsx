import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center px-4 py-2 lg:px-6">
          <Link href="/" className="py-2 type-heading">
            면접 리허설
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 lg:px-6 lg:py-12">{children}</main>
      <SiteFooter width="max-w-3xl" />
    </div>
  );
}
