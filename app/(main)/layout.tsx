import { AppHeader } from "@/components/app-header";
import { SiteFooter } from "@/components/site-footer";

// 레이아웃은 세션을 읽지 않는다 (Cache Components: 세션 읽기는 각 페이지의 loading.tsx 경계 안에서)
export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
