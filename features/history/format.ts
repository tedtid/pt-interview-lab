import { formatKoreanDate } from "@/lib/time";
import type { HistoryItem } from "./components/history-list";
import { type HistoryRow, sessionHref } from "./queries";

/** 목록 한 줄: 메타(작게) → 제목 → 오른쪽 핵심 값 (patterns.md 9절) */
export function toHistoryItem(r: HistoryRow): HistoryItem {
  const parts = [r.type === "PT" ? "PT" : "에세이", formatKoreanDate(r.startedAt)];
  if (r.mode === "REAL") parts.push("실전 모드");
  if (r.usedHint || r.usedRecommend) parts.push("도움 사용");
  if (r.status === "ABANDONED") parts.push("중단됨");
  return {
    id: r.id,
    href: sessionHref(r),
    type: r.type,
    meta: parts.join(" · "),
    title: r.title,
    value: r.type === "PT" ? (r.totalScore !== null ? `${r.totalScore}/30` : null) : `${r.replies}턴`,
    inProgress: r.inProgress,
  };
}
