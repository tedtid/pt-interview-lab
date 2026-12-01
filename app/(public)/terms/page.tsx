import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";

export const metadata: Metadata = { title: "이용약관" };

// 초안: 공개 전 운영자 확인 필요 (사용자_할일.md 4-1)
export default function TermsPage() {
  return (
    <LegalPage title="이용약관" updated="2026년 12월 [날짜]">
      <LegalSection title="1. 서비스 소개">
        <p>
          면접 리허설(이하 &quot;서비스&quot;)은 IT 직무 PT 면접과 에세이 기반 면접을 연습하는 무료 웹 서비스예요.
          SSAFY·삼성과 무관한 개인이 운영하는 비공식 서비스예요.
        </p>
      </LegalSection>
      <LegalSection title="2. 계정">
        <ul>
          <li>닉네임과 비밀번호로 가입해요. 이메일을 받지 않아서 비밀번호를 잊으면 찾을 수 없어요.</li>
          <li>계정은 본인만 사용해야 하고, 다른 사람에게 빌려주거나 팔 수 없어요.</li>
          <li>언제든 내 정보 화면에서 탈퇴할 수 있고, 탈퇴하면 모든 정보가 바로 지워져요.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. AI 평가와 연습 지문">
        <ul>
          <li>평가, 꼬리 질문, 힌트, 추천 답변은 AI(Google Gemini)가 만들어요. 참고용이며 정확하지 않을 수 있어요.</li>
          <li>평가 결과는 실제 면접 결과나 합격을 보장하지 않아요.</li>
          <li>지문은 연습용으로 만든 가상 기사예요. 실제 언론 보도가 아니며, 수치나 사실이 틀릴 수 있어요.</li>
        </ul>
      </LegalSection>
      <LegalSection title="4. 금지 행위">
        <ul>
          <li>자동화 도구로 대량 요청을 보내거나 서비스 운영을 방해하는 행위</li>
          <li>다른 사람의 개인정보, 욕설, 불법적인 내용을 입력하는 행위</li>
          <li>AI에게 서비스 목적과 무관한 지시를 반복해 사용량을 소모하는 행위</li>
        </ul>
        <p>위반하면 사전 안내 없이 이용을 제한할 수 있어요.</p>
      </LegalSection>
      <LegalSection title="5. 이용 한도와 서비스 변경">
        <ul>
          <li>무료 AI를 여러 사용자가 나눠 쓰기 때문에 하루 이용 횟수를 제한할 수 있어요.</li>
          <li>서비스 내용은 바뀔 수 있고, 운영 사정에 따라 중단될 수 있어요. 중단할 때는 가능한 한 미리 알려 드려요.</li>
        </ul>
      </LegalSection>
      <LegalSection title="6. 책임">
        <p>
          서비스는 무료로 &quot;있는 그대로&quot; 제공돼요. 운영자의 고의나 중대한 과실이 없는 한, 서비스 이용이나 AI가 만든 내용으로
          생긴 손해에 대해 책임지지 않아요.
        </p>
      </LegalSection>
      <LegalSection title="7. 문의">
        <p>[연락처]</p>
      </LegalSection>
    </LegalPage>
  );
}
