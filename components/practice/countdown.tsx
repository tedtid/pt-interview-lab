"use client";

import { Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

function left(deadline: string) {
  return Math.max(0, Math.ceil((new Date(deadline).getTime() - Date.now()) / 1000));
}

/**
 * 실전 모드 타이머 (ui-guide patterns.md 5절)
 * 서버 마감 시각 기준 → 새로고침해도 이어짐. 5분 이하 warn, 1분·종료 때만 화면 낭독기 알림.
 */
export function Countdown({ deadline, label, onExpire }: { deadline: string; label: string; onExpire?: () => void }) {
  const [sec, setSec] = useState(() => left(deadline));
  const fired = useRef(false);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const id = setInterval(() => {
      const s = left(deadline);
      setSec(s);
      if (s === 60) setAnnounce("1분 남았어요");
      if (s === 0 && !fired.current) {
        fired.current = true;
        setAnnounce("시간이 끝났어요");
        onExpire?.();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline, onExpire]);

  const warn = sec <= 5 * 60;
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");

  return (
    <>
      <div
        role="timer"
        aria-label={`${label} ${Math.floor(sec / 60)}분 ${sec % 60}초 남음`}
        className={cn(
          "flex h-11 shrink-0 items-center gap-1.5 rounded-md px-3 type-number text-base lg:text-lg",
          warn ? "bg-warn-soft text-warn" : "bg-card text-foreground"
        )}
      >
        <Timer className="size-4" aria-hidden="true" />
        {mm}:{ss}
      </div>
      <span className="sr-only" aria-live="assertive">
        {announce}
      </span>
    </>
  );
}
