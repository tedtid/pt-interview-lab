// lab 전용: 모바일 폭(390px) 미리보기. 실제 서비스 화면 아님
const frames = [
  { src: "/lab/pt", label: "PT 답변 작성" },
  { src: "/lab/result", label: "평가 + 꼬리 질문" },
  { src: "/lab/result/streaming", label: "꼬리 질문 응답 중" },
];

export default function LabIndex() {
  return (
    <main className="flex flex-wrap gap-6 p-6">
      {frames.map((f) => (
        <figure key={f.src} className="flex flex-col gap-2">
          <figcaption className="type-label">{f.label}</figcaption>
          <iframe
            src={f.src}
            title={f.label}
            width={390}
            height={844}
            className="rounded-xl border border-input bg-background"
          />
        </figure>
      ))}
    </main>
  );
}
