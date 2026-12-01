import Link from "next/link";

/** F-BASE-05 비공식 표시 + F-BASE-04 약관 링크 */
export function SiteFooter({ width = "max-w-7xl" }: { width?: string }) {
  return (
    <footer className="mt-auto border-t border-border">
      <div className={`mx-auto ${width} px-4 py-5 type-micro text-muted-foreground lg:px-6`}>
        <p>SSAFY·삼성과 무관한 비공식 연습 서비스예요. 지문은 연습용으로 만든 가상 기사예요.</p>
        <p className="mt-1">
          <Link href="/terms" className="underline-offset-4 hover:underline">
            이용약관
          </Link>
          <span aria-hidden="true"> · </span>
          <Link href="/privacy" className="underline-offset-4 hover:underline">
            개인정보 처리방침
          </Link>
        </p>
      </div>
    </footer>
  );
}
