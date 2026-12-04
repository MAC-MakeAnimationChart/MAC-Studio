import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { CHARTS } from "@/components/charts/registry";
import { Breadcrumb } from "@/components/breadcrumb";
import { BlockTitle, PageHero } from "@/components/page-parts";
import { Reveal } from "@/components/reveal";
import { GuideTable } from "@/components/guide-table";
import { PromptCopier, SampleDownloads } from "@/components/guide-tools";
import { CHART_NEEDS, DEFAULT_NEED, EXAMPLES } from "@/lib/data-guide";
import { FREE_UPLOAD_MB, MEMBER_UPLOAD_MB } from "@/lib/limits";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/guide");

const card =
  "rounded-2xl border border-[color:var(--c-border-e5e8f0)] bg-[color:var(--c-bg-ffffff)]";

// Same wording as the design handoff (content/pages.ts guidePage).
const FACTS = [
  { k: "지원 파일", v: "CSV·XLSX" },
  { k: "최대 용량", v: `${FREE_UPLOAD_MB}MB(회원 ${MEMBER_UPLOAD_MB}MB)` },
  { k: "처리 방식", v: "브라우저 내 처리" },
];
const STEPS = [
  {
    step: "STEP 01",
    title: "첫 번째 행에 열 이름을 입력해 주세요",
    desc: "첫 번째 행은 데이터의 열 이름으로 인식해요.\n단위가 있다면 ‘방문자(명)’처럼 열 이름에 함께 입력해 주세요.",
  },
  {
    step: "STEP 02",
    title: "숫자 값에는 숫자만 입력해 주세요",
    desc: "숫자에 문자나 단위가 포함되면 숫자로 인식되지 않을 수 있어요.\n단위는 열 이름에 표시하고, 셀에는 숫자만 입력해 주세요.",
  },
  {
    step: "STEP 03",
    title: "병합된 셀과 빈 행을 정리해 주세요",
    desc: "병합된 셀이나 비어 있는 행이 있으면\n데이터를 정확하게 불러오기 어려워요.\n불필요한 제목은 삭제하고, 셀 병합을 해제한 뒤 빈 행을 정리해 주세요.",
  },
];
const section = "mx-auto max-w-[1200px] px-5 pb-24 sm:px-8 sm:pb-32";

export default function GuidePage() {
  return (
    <main className="text-[color:var(--c-text-0c1b4c)]">
      <Breadcrumb
        trail={[{ name: "데이터 형식 안내", path: "/guide" }]}
        visible={false}
      />
      <PageHero
        eyebrow="Data format"
        title={["차트를 만들기 전,", "데이터를 준비해 주세요"]}
      >
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-[color:var(--c-border-e5e8f0)] bg-[color:var(--c-border-e5e8f0)] sm:grid-cols-3">
          {FACTS.map((f) => (
            <div
              key={f.k}
              className="bg-[color:var(--c-bg-ffffff)] px-6 py-6 md:px-8"
            >
              <dt className="text-[14px] text-[color:var(--c-text-7b8497)]">
                {f.k}
              </dt>
              <dd className="mt-1 text-[20px] font-bold">{f.v}</dd>
            </div>
          ))}
        </dl>
      </PageHero>

      <section className={`${section} flex flex-col gap-8`}>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <Reveal as="li" key={s.step}>
              <div className={`${card} flex h-full flex-col gap-3 p-7`}>
                <span className="text-[14px] font-semibold text-[color:var(--violet-500)]">
                  {s.step}
                </span>
                <h3 className="text-[20px] leading-[1.4] font-bold">
                  {s.title}
                </h3>
                <p className="text-[15px] leading-[1.7] whitespace-pre-line text-[color:var(--c-text-4a5272)]">
                  {s.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
        <div className={`${card} p-5`}>
          <p className="mb-3 text-[13px] font-bold">이런 모양이에요</p>
          <GuideTable
            table={{
              headers: ["월", "방문자(명)", "전환수(건)"],
              rows: [
                ["1월", "1200", "90"],
                ["2월", "1850", "140"],
                ["3월", "1500", "110"],
              ],
            }}
            tone="good"
          />
          <p className="mt-3 text-[12px] leading-[1.7] text-[color:var(--c-text-7b8497)]">
            첫 줄은 열 이름, 첫 열은 항목 이름(월), 나머지는 숫자예요.
            엑셀(.xlsx)이든 CSV든 같은 모양이면 돼요.
          </p>
        </div>
      </section>

      <section className={`${section} flex flex-col gap-8`}>
        <BlockTitle lines={["이런 데이터는 수정이 필요해요"]} />
        <div className="flex flex-col gap-4">
          {EXAMPLES.map((ex) => (
            <article key={ex.title} className={`${card} p-5`}>
              <h3 className="text-[15px] font-bold">{ex.title}</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-[11px] font-bold text-[color:var(--c-text-e0553a)]">
                    수정 전
                  </p>
                  <GuideTable table={ex.bad} tone="bad" />
                </div>
                <div>
                  <p className="mb-2 text-[11px] font-bold text-[color:var(--c-text-43aa77)]">
                    수정 후
                  </p>
                  <GuideTable table={ex.good} tone="good" />
                </div>
              </div>
              <p className="mt-4 text-[13px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
                {ex.how}
              </p>
              <p className="mt-1 text-[12px] leading-[1.7] text-[color:var(--c-text-7b8497)]">
                {ex.autoFix ??
                  "자동으로 찾아 주지는 못해요. 데이터 확인 단계의 표나 편집 화면의 데이터셋 탭에서 직접 지워 주세요."}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className={`${section} flex flex-col gap-8`}>
        <BlockTitle lines={["차트별로 필요한", "데이터를 확인하세요"]} />
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-[color:var(--c-bg-fafafc)] text-[color:var(--c-text-7b8497)]">
                <th className="px-4 py-3 font-medium">차트</th>
                <th className="px-4 py-3 font-medium">필요한 데이터</th>
                <th className="px-4 py-3 font-medium">활용 예시</th>
              </tr>
            </thead>
            <tbody>
              {CHARTS.map((c) => {
                const need = CHART_NEEDS[c.type] ?? DEFAULT_NEED;
                return (
                  <tr
                    key={c.type}
                    className="border-t border-[color:var(--c-border-e3e6f0)] align-top"
                  >
                    <th className="whitespace-nowrap px-4 py-3 font-bold">
                      {c.type}
                    </th>
                    <td className="px-4 py-3 leading-[1.7] text-[color:var(--c-text-4a5272)]">
                      {need.shape}
                    </td>
                    <td className="px-4 py-3 leading-[1.7] text-[color:var(--c-text-7b8497)]">
                      {need.example}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${section} flex flex-col gap-8`}>
        <BlockTitle lines={["샘플 데이터로 연습해 보세요"]} />
        <SampleDownloads />
      </section>

      <section className={`${section} flex flex-col gap-8`}>
        <BlockTitle lines={["AI로 차트에 필요한 데이터 정리하기"]} />
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            "만들고 싶은 차트를 선택하고 ‘프롬프트 복사’를 눌러 주세요.",
            "복사한 프롬프트를 AI 챗봇에 붙여 넣고,\n하단에 원본 데이터를 입력해 주세요.",
            "AI가 정리한 데이터를 CSV 파일로 저장하거나\n엑셀에 붙여 넣은 뒤 올려 주세요.",
          ].map((t, i) => (
            <li
              key={t}
              className={`${card} flex gap-3 p-5 text-[14px] leading-[1.7] whitespace-pre-line text-[color:var(--c-text-4a5272)]`}
            >
              <span className="text-[13px] font-semibold text-[color:var(--violet-500)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              {t}
            </li>
          ))}
        </ol>
        <PromptCopier chartTypes={CHARTS.map((c) => c.type)} />
        <p className="flex items-start gap-2 rounded-lg border border-[color:var(--c-border-f97316)] px-4 py-3 text-[12px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
          <ShieldAlert
            size={16}
            className="mt-0.5 shrink-0 text-[color:var(--c-text-c2410c)]"
            aria-hidden="true"
          />
          AI에 붙여넣은 데이터는 MAC Studio가 아니라 그 AI 서비스로 전송돼요.
          이름, 연락처 같은 개인정보나 외부에 공개하면 안 되는 자료는 지우고
          사용하세요.
        </p>
      </section>
    </main>
  );
}
