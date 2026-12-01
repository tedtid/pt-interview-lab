import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal";

export const metadata: Metadata = { title: "개인정보 처리방침" };

// 초안: 공개 전 운영자 확인 필요 (사용자_할일.md 4-1). 법률 자문을 거친 문서가 아님
export default function PrivacyPage() {
  return (
    <LegalPage title="개인정보 처리방침" updated="2026년 12월 [날짜]">
      <LegalSection title="1. 수집하는 정보">
        <ul>
          <li>가입할 때: 닉네임, 비밀번호(복원할 수 없는 형태로 바꿔 저장), 약관 동의 시각</li>
          <li>이용할 때: 등록한 에세이, 연습 답변과 대화, 평가 결과, 키워드 메모, 만든 지문</li>
          <li>자동으로: 로그인 유지 정보(쿠키), AI 기능 사용 횟수, 요청 제한을 위한 접속 IP(최대 1시간 보관)</li>
        </ul>
        <p>이메일, 실명, 전화번호는 받지 않아요. 에세이와 답변에도 실명, 연락처, 학교명 같은 정보는 쓰지 말아 주세요.</p>
      </LegalSection>
      <LegalSection title="2. 이용 목적">
        <ul>
          <li>계정 확인과 로그인 유지</li>
          <li>연습 기능 제공: 평가, 꼬리 질문, 힌트, 추천 답변, 기록 보기</li>
          <li>과도한 요청을 막고 서비스를 안정적으로 운영</li>
        </ul>
      </LegalSection>
      <LegalSection id="ai" title="3. 외부 AI 전송 (Google Gemini)">
        <ul>
          <li>평가와 대화를 위해 답변, 에세이, 지문 내용을 Google Gemini API로 보내요.</li>
          <li>
            서비스는 Gemini API <strong>무료 등급</strong>을 써요. Google 약관에 따라 보낸 내용이 Google의 서비스 개선에 쓰이거나
            사람이 검토할 수 있어요.
          </li>
          <li>닉네임과 계정 정보는 보내지 않아요.</li>
        </ul>
      </LegalSection>
      <LegalSection title="4. 처리를 맡기는 곳 (국외 이전 포함)">
        <ul>
          <li>Vercel Inc.: 웹 서비스 운영 (서버 지역 싱가포르)</li>
          <li>Neon (Databricks): 데이터베이스 (싱가포르)</li>
          <li>Upstash: 요청 제한 기록 (싱가포르)</li>
          <li>Google LLC: AI 응답 생성 (Gemini API)</li>
        </ul>
        <p>서비스 이용 시점에 위 업체로 정보가 전송돼요.</p>
      </LegalSection>
      <LegalSection title="5. 보관 기간과 삭제">
        <ul>
          <li>탈퇴하면 모든 정보를 바로 지워요.</li>
          <li>1년 동안 로그인하지 않은 계정은 정리할 수 있어요.</li>
          <li>요청 제한용 IP 기록은 최대 1시간 뒤 자동으로 사라져요.</li>
        </ul>
      </LegalSection>
      <LegalSection title="6. 이용자의 권리">
        <p>내 정보 화면에서 언제든 탈퇴(전체 삭제)할 수 있어요. 그 밖의 요청은 아래로 문의해 주세요.</p>
      </LegalSection>
      <LegalSection title="7. 문의">
        <p>[연락처]</p>
      </LegalSection>
    </LegalPage>
  );
}
