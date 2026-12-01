// 연습 진행 화면: 메뉴 없이 집중 (ui-guide patterns.md 8절)
export default function FocusLayout({ children }: LayoutProps<"/">) {
  return <div className="flex min-h-dvh flex-col">{children}</div>;
}
