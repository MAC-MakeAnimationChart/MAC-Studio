import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LegalPage } from "@/components/legal-page";
import { COMPANY } from "@/lib/company";
import {
  FREE_UPLOAD_MB,
  MEMBER_STORAGE_MB,
  MEMBER_UPLOAD_MB,
} from "@/lib/limits";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/terms");

function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="mt-4 text-[16px] font-bold text-[color:var(--c-text-0c1b4c)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

// TEMPORARY draft written by the AI (decided by the team lead on 2026-12-03). It must be reviewed by
// legal before launch (docs/EH_TODO.md). Keep the version in sync with NEXT_PUBLIC_TERMS_VERSION.
export default function TermsPage() {
  return (
    <LegalPage title="이용약관" path="/terms" eyebrow="Terms">
      <p className="rounded-lg bg-[color:var(--c-bg-f3f7ff)] px-4 py-3 text-[13px]">
        임시 약관이에요(버전 v1). 정식 출시 전에 검토를 거쳐 내용이 바뀔 수
        있어요. 바뀌면 이 페이지에 먼저 알려요.
      </p>

      <Article title="제1조 (목적)">
        <p>
          이 약관은 {COMPANY.name}(이하 &quot;운영자&quot;)가 제공하는 차트 제작
          서비스 MAC Studio(이하 &quot;서비스&quot;)의 이용 조건과 운영자·이용자
          사이의 권리와 의무, 책임을 정해요.
        </p>
      </Article>

      <Article title="제2조 (서비스 내용)">
        <p>
          서비스는 CSV·엑셀 파일을 올리면 차트를 만들고 다듬어 이미지(JPG, PNG,
          TIFF) 등으로 내려받을 수 있게 해 주는 무료 도구예요. 운영자는 서비스를
          개선하기 위해 기능과 화면을 바꾸거나 일부를 중단할 수 있어요.
        </p>
      </Article>

      <Article title="제3조 (이용자와 회원)">
        <ul className="list-disc pl-5">
          <li>
            회원가입 없이도 파일을 올리고 차트를 만들어 내려받을 수 있어요(비회원).
            비회원이 올릴 수 있는 파일은 {FREE_UPLOAD_MB}MB까지예요.
          </li>
          <li>
            회원은 이메일 또는 카카오·구글·네이버 계정으로 가입할 수 있고, 이
            약관과 개인정보처리방침에 동의해야 해요. 회원은 파일을{" "}
            {MEMBER_UPLOAD_MB}MB까지 올릴 수 있고, 저장한 데이터와 차트는 합계{" "}
            {MEMBER_STORAGE_MB}MB까지 보관할 수 있어요.
          </li>
          <li>
            회원은 가입 정보를 정확하게 유지해야 하고, 계정을 다른 사람에게 넘기거나
            빌려줄 수 없어요.
          </li>
        </ul>
      </Article>

      <Article title="제4조 (이용자의 데이터)">
        <ul className="list-disc pl-5">
          <li>
            이용자가 올린 파일의 내용과 만든 차트에 대한 권리는 이용자에게 있어요.
            운영자는 이용자의 데이터를 서비스를 제공하는 목적 외에 쓰지 않아요.
          </li>
          <li>
            파일을 읽고 차트를 그리고 이미지로 내보내는 과정은 이용자의 브라우저
            안에서만 이루어지고, 서버로 보내지 않아요. 회원이 &quot;저장&quot;을
            누르면 편집한 표 데이터, 차트 설정, 미리보기 이미지가 서버에
            저장돼요.
          </li>
          <li>
            저장한 데이터와 차트는 마지막으로 수정한 뒤 90일이 지나면 자동으로
            정리될 수 있어요. 보관이 필요한 차트는 이미지로 내려받아 두세요.
          </li>
          <li>
            다른 사람의 개인정보, 저작권을 침해하는 자료, 법에 어긋나는 자료는
            올리면 안 돼요. 그로 인한 책임은 올린 이용자에게 있어요.
          </li>
        </ul>
      </Article>

      <Article title="제5조 (이용자의 의무)">
        <p>이용자는 다음 행위를 해서는 안 돼요.</p>
        <ul className="list-disc pl-5">
          <li>다른 사람의 계정이나 개인정보를 도용하는 행위</li>
          <li>서비스를 자동화된 방법으로 과도하게 호출하거나 운영을 방해하는 행위</li>
          <li>서비스의 소스나 보안 장치를 무단으로 분석·변조하는 행위</li>
          <li>법령이나 공공질서에 어긋나는 행위</li>
        </ul>
      </Article>

      <Article title="제6조 (탈퇴와 이용 제한)">
        <ul className="list-disc pl-5">
          <li>
            회원은 언제든 탈퇴할 수 있어요. 탈퇴하면 바로 로그인할 수 없고, 저장한
            데이터와 계정 정보는 탈퇴 후 3개월이 지나면 삭제돼요.
          </li>
          <li>
            탈퇴한 이메일로는 다시 가입할 수 없어요. 탈퇴 화면에서 안내해요.
          </li>
          <li>
            이용자가 제5조를 어기면 운영자는 경고, 이용 제한, 계정 정지를 할 수
            있어요.
          </li>
        </ul>
      </Article>

      <Article title="제7조 (광고)">
        <p>
          서비스는 무료로 제공되는 대신 화면에 광고를 보여줄 수 있어요. 광고 내용은
          광고주의 책임이에요.
        </p>
      </Article>

      <Article title="제8조 (책임의 범위)">
        <ul className="list-disc pl-5">
          <li>
            서비스는 무료로 &quot;있는 그대로&quot; 제공돼요. 운영자는 서비스가
            끊김 없이 오류 없이 동작한다고 보증하지 않아요.
          </li>
          <li>
            이용자가 만든 차트의 정확성과 사용 결과는 이용자가 확인해야 해요.
            운영자는 이용자의 데이터 입력 오류나 차트 해석으로 생긴 손해에 책임지지
            않아요.
          </li>
          <li>
            천재지변, 통신·클라우드 장애처럼 운영자가 통제할 수 없는 사유로 생긴
            손해에는 운영자가 책임지지 않아요. 다만 운영자의 고의 또는 중대한
            과실로 생긴 손해는 법령에 따라 책임져요.
          </li>
        </ul>
      </Article>

      <Article title="제9조 (약관의 변경)">
        <p>
          약관을 바꾸면 시행일 7일 전부터 이 페이지에 알려요. 이용자에게 불리한
          변경은 30일 전에 알리고, 회원에게는 다시 동의를 받을 수 있어요.
        </p>
      </Article>

      <Article title="제10조 (준거법과 분쟁)">
        <p>
          이 약관은 대한민국 법에 따라 해석되고, 서비스와 관련한 분쟁은 민사소송법에
          따른 관할 법원에서 해결해요.
        </p>
      </Article>

      <Article title="부칙">
        <p>이 약관은 정식 출시일부터 시행해요. 운영자 정보는 서비스 하단에 있어요.</p>
      </Article>
    </LegalPage>
  );
}
