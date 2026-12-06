import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LegalPage } from "@/components/page/LegalPage";
import { policy } from "@/content/common";
import { COMPANY } from "@/lib/company";
import { MEMBER_STORAGE_MB } from "@/lib/limits";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/privacy");

function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="mt-5 text-title-sm font-bold text-text-primary first:mt-0">{title}</h2>
      {children}
    </section>
  );
}

// TEMPORARY draft written by the AI from the QA list (PM-2, decided by the team lead on 2026-12-06).
// It must be reviewed by legal before launch (docs/EH_TODO.md). Values filled in on 2026-12-06 by the team lead's answers:
// hosting AWS, no overseas transfer, retention 90 days, officer and effective date below. The log retention and the mail vendor are the AI's assumptions.
const OFFICER = { name: "고성민", phone: "010-3065-0553" };
const EFFECTIVE = "2026년 12월 7일";
export default function PrivacyPage() {
  return (
    <LegalPage
      doc="privacy"
      notice={`시행일 ${EFFECTIVE} · 정식 출시 전에 검토를 거쳐 내용이 바뀔 수 있어요. 바뀌면 이 페이지에 먼저 알려요.`}
    >
      <p>
        {COMPANY.name}(이하 &quot;운영자&quot;)는 차트 제작 서비스 MAC Studio(이하 &quot;서비스&quot;)를 제공하면서 필요한 개인정보만 모으고,
        법령에 따라 안전하게 다뤄요.
      </p>

      <Article title="제1조 (파일과 저장 데이터의 처리)">
        <ul className="list-disc pl-5">
          <li>{policy.processing} 파일을 읽고 차트를 그리고 이미지로 내보내는 과정은 이용자의 브라우저 안에서만 이루어져요.</li>
          <li>
            {policy.storage} 회원이 &quot;저장&quot;을 누르면 편집한 표 데이터, 차트 설정, 미리보기 이미지가 서버에 저장돼요(회원당 {MEMBER_STORAGE_MB}MB까지).
          </li>
          <li>비회원이 만든 차트는 저장을 누르지 않는 한 서버로 보내지 않아요.</li>
        </ul>
      </Article>

      <Article title="제2조 (수집하는 개인정보 항목)">
        <ul className="list-disc pl-5">
          <li>회원가입: 이메일, 비밀번호(암호화해서 보관해요)</li>
          <li>카카오·구글·네이버 계정으로 가입할 때: 해당 서비스가 알려 주는 소셜 로그인 식별자와 이메일</li>
          <li>서비스 이용: 회원이 저장한 데이터셋, 차트, 미리보기 이미지</li>
          <li>로그인 유지: 로그인 유지용 쿠키</li>
          <li>자동으로 생기는 정보: 접속 기록(접속 일시, IP 주소, 브라우저 종류, 오류 기록)</li>
        </ul>
        <p>파일 안에 개인정보가 들어 있으면 저장 데이터에 함께 보관돼요. 저장하기 전에 꼭 확인해 주세요.</p>
      </Article>

      <Article title="제3조 (이용 목적)">
        <ul className="list-disc pl-5">
          <li>회원 가입 확인, 로그인과 본인 확인(이메일 인증 포함)</li>
          <li>저장한 데이터셋과 차트를 다시 열어 편집할 수 있게 제공</li>
          <li>서비스 안정성 유지, 오류 확인, 부정 이용 방지</li>
          <li>약관 변경 등 서비스 이용에 필요한 안내</li>
        </ul>
      </Article>

      <Article title="제4조 (보관 기간과 파기)">
        <ul className="list-disc pl-5">
          <li>
            저장한 데이터와 차트는 마지막으로 수정한 뒤 90일이 지나면 삭제될 수 있어요(서버에 보관한 데이터도 같아요, 이용약관 제4조). 보관이 필요한 차트는 이미지로 내려받아 두세요.
          </li>
          <li>회원이 마이페이지에서 지우면 해당 데이터셋과 차트는 서버에서 삭제돼요.</li>
          <li>탈퇴하면 바로 로그인할 수 없고, 저장한 데이터와 계정 정보는 탈퇴 후 3개월이 지나면 삭제돼요(이용약관 제6조).</li>
          <li>접속 기록은 통신비밀보호법에 따라 3개월 동안 보관한 뒤 삭제해요.</li>
          <li>전자적 파일은 복구할 수 없는 방법으로 지워요.</li>
        </ul>
      </Article>

      <Article title="제5조 (처리 위탁)">
        <p>운영자는 서비스 제공을 위해 아래 업무를 외부 업체에 맡겨요. 맡기는 업체와 내용이 바뀌면 이 페이지에 알려요.</p>
        <ul className="list-disc pl-5">
          <li>서버 호스팅과 데이터 보관: Amazon Web Services(AWS)</li>
          <li>이메일 인증코드 발송: Amazon Web Services(AWS)의 이메일 발송 서비스</li>
        </ul>
      </Article>

      <Article title="제6조 (국외 이전)">
        <p>
          서버는 국내(AWS 서울 리전)에 있고, 개인정보를 국외로 이전하지 않아요. 나중에 국외로 옮기게 되면 이전받는 국가와 업체, 이전 항목을 이곳에 먼저 알려요.
        </p>
      </Article>

      <Article title="제7조 (이용자의 권리와 행사 방법)">
        <ul className="list-disc pl-5">
          <li>이용자는 언제든 자신의 개인정보를 확인하고 수정하거나 삭제를 요청할 수 있어요.</li>
          <li>저장한 데이터셋과 차트는 마이페이지에서 직접 지울 수 있어요.</li>
          <li>회원 탈퇴는 마이페이지의 &quot;회원 탈퇴&quot;에서 직접 할 수 있어요.</li>
          <li>그 밖의 요청은 아래 개인정보 보호책임자에게 알려 주세요.</li>
        </ul>
      </Article>

      <Article title="제8조 (안전하게 지키는 방법)">
        <ul className="list-disc pl-5">
          <li>비밀번호는 암호화해서 보관하고, 운영자도 원래 비밀번호를 알 수 없어요.</li>
          <li>서버와 주고받는 내용은 암호화된 연결(HTTPS)로 보내요.</li>
          <li>개인정보에 접근할 수 있는 사람과 권한을 필요한 만큼으로 줄여요.</li>
        </ul>
      </Article>

      <Article title="제9조 (쿠키)">
        <p>
          로그인을 유지하기 위해 쿠키를 써요. 브라우저 설정에서 쿠키를 막을 수 있지만, 그러면 로그인이 유지되지 않을 수 있어요. 밝은·어두운 모드 선택 같은
          설정은 이용자의 브라우저에만 저장돼요.
        </p>
      </Article>

      <Article title="제10조 (개인정보 보호책임자)">
        <ul className="list-disc pl-5">
          <li>책임자: {OFFICER.name}</li>
          <li>전화: {OFFICER.phone}</li>
          {COMPANY.email && <li>이메일: {COMPANY.email}</li>}
        </ul>
        <p>개인정보 침해 신고나 상담이 필요하면 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118)에도 문의할 수 있어요.</p>
      </Article>

      <Article title="제11조 (방침의 변경)">
        <p>방침을 바꾸면 시행일 7일 전부터 이 페이지에 알려요. 이용자에게 불리한 변경은 30일 전에 알려요.</p>
      </Article>

      <Article title="부칙">
        <p>이 방침은 {EFFECTIVE}부터 시행해요.</p>
      </Article>
    </LegalPage>
  );
}
