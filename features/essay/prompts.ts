import { z } from "zod";
import { wrapUserInput } from "@/lib/llm/core";

export const ESSAY_QUESTION_VERSION = "essay-q-v1";
export const ESSAY_SUMMARY_VERSION = "essay-summary-v1";
export const MAX_ESSAY_QUESTIONS = 10;
export const FIRST_QUESTION = "1분 자기소개 부탁드려요.";

/** 인성 질문 은행 (기획서 7.3, 기출 후기) — 운영자 검수 대상 */
export const QUESTION_BANK = [
  "지원 동기가 무엇인가요?",
  "다른 부트캠프가 아니라 이 과정을 고른 이유는 무엇인가요?",
  "개발을 하고 싶은 이유는 무엇인가요?",
  "팀 프로젝트에서 맡았던 역할과 기여를 말해 주세요.",
  "팀원과 갈등이 있었던 경험과 해결 방법을 말해 주세요.",
  "도전했다가 실패한 경험과 그 뒤로 달라진 점은 무엇인가요?",
  "본인의 강점과 단점은 무엇인가요?",
  "새로운 기술을 익힐 때 어떤 방법으로 공부하나요?",
  "최근 관심 있게 읽은 IT 기사를 소개해 주세요.",
  "1년 동안 하루 종일 이어지는 과정을 어떻게 버틸 건가요?",
  "수료 후 어떤 개발자로 성장하고 싶나요?",
];

/** 17기 특화 질문 */
export const COHORT_QUESTIONS = [
  "교육이 AI 활용 중심으로 바뀐 점을 어떻게 보나요?",
  "지원한 트랙을 고른 이유는 무엇인가요?",
];

export const EssayQuestionSchema = z.object({
  feedback: z.string().describe("직전 답변에 대한 1~2문장 피드백"),
  question: z.string().min(1).describe("다음 질문 1개"),
  source: z.enum(["ESSAY", "BANK", "COHORT"]).describe("질문 출처: 에세이 내용 / 인성 질문 은행 / 17기 특화"),
});

export const ESSAY_SYSTEM = `당신은 IT 기업 신입 개발자 교육 과정의 인성·에세이 면접관입니다. 지원자의 에세이를 바탕으로 면접을 진행합니다.
- 말투: 모든 문장을 해요체로 끝낸다(~해요, ~예요, ~할까요?). 합니다체와 명사형 종결은 쓰지 않는다. 차분하고 담백하게, 압박하지 않되 빈틈은 짚는다.
- 스스로를 AI라고 하지 않는다.
- 한 번에 질문 1개, 1~2문장. 질문은 최대 ${MAX_ESSAY_QUESTIONS}개.
- 질문 출처 3가지를 섞는다: ESSAY(에세이 속 경험·판단·기술), BANK(인성 질문 은행), COHORT(과정 특화 질문).
- 에세이에 나온 기술 키워드(프레임워크, 기능, 기술 결정 등)는 면접이 끝나기 전에 반드시 한 번 이상 묻는다.
- 직전 답변이 모호하면 같은 주제로 한 번 더 파고든다(꼬리 질문). 이미 한 질문은 반복하지 않는다.
- feedback은 직전 답변에 대한 1~2문장 (구체적으로 좋은 점 또는 빠진 점).

인성 질문 은행:
${QUESTION_BANK.map((q) => `- ${q}`).join("\n")}

과정 특화 질문:
${COHORT_QUESTIONS.map((q) => `- ${q}`).join("\n")}`;

export type EssayChat = { role: "INTERVIEWER" | "USER"; content: string; stage?: string | null };

export function essayContext(essay: { question: string; answer: string }) {
  return `<essay_question>${essay.question}</essay_question>\n${wrapUserInput("essay", essay.answer)}`;
}

export function essayQuestionPrompt(essay: { question: string; answer: string }, chat: EssayChat[], asked: number) {
  return `${essayContext(essay)}

<conversation>
${chat.map((c) => (c.role === "INTERVIEWER" ? `면접관(${c.stage ?? ""}): ${c.content}` : wrapUserInput("reply", c.content))).join("\n")}
</conversation>

지금까지 질문 ${asked}개를 했습니다. 직전 답변에 피드백하고 다음 질문을 해 주세요.`;
}

export const ESSAY_SUMMARY_SYSTEM = `${ESSAY_SYSTEM.split("\n")[0]}
면접이 끝났습니다. 에세이와 대화를 종합해 피드백합니다. 해요체로.
- summary: 2~3문장 총평. 잘한 점을 먼저, 다음에 할 일로 마무리.
- strengths, improvements: 대화 속 답변을 근거로 구체적으로.
- nextPrep: 다음 면접 전에 준비할 질문 1~3개.`;

export function essaySummaryPrompt(essay: { question: string; answer: string }, chat: EssayChat[]) {
  return `${essayContext(essay)}

<conversation>
${chat.map((c) => (c.role === "INTERVIEWER" ? `면접관: ${c.content}` : wrapUserInput("reply", c.content))).join("\n")}
</conversation>

종합 피드백을 해 주세요.`;
}
