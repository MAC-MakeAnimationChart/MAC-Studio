import { pageMetadata } from "@/lib/seo";
import { PlanCta } from "@/components/page/PlanCta";
import { StartTutorial } from "@/components/page/StartTutorial";
import { BlockTitle, PageHero, PageShell } from "@/components/page/PageParts";
import { Accordion } from "@/components/ui/Accordion";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { usagePage as c } from "@/content/pages";

export const metadata = pageMetadata("/usage");

/**
 * 이용 안내(12/03, 옛 요금제 · /pricing은 여기로 넘겨요) — 비회원 · Studio 회원 두 가지만.
 *  ① 연보라 번짐 띠(.band-glow, 메모 328): 흰 카드 하나 — 왼쪽 '비회원 무료 / 구분선 / Studio 회원 무료'(메모 327 · 330 배경 없음),
 *     오른쪽 공통 4가지(제목은 메모 326으로 삭제). 무료라는 점과 공통 기능을 먼저 보여 줘요.
 *  ② 비교 표(데이터 형식 안내의 '차트마다 필요한 표'와 같은 토스페이먼츠 표 문법): 파일 업로드 용량 · 다운로드 해상도 · 차트 저장,
 *     표 맨 아래 줄에 칸별 버튼. Studio 회원 칸 값은 보라 글자로 — 가입하면 달라지는 쪽이 눈에 먼저 들어오게.
 *  ③ 이용 방법 알아보기(12/05): 시작하기 1단계 '튜토리얼 보기'와 같은 화면을 창 없이 페이지 안에 — 화면에 보일 때만 자동 재생.
 *  ④ 자주 묻는 질문.
 */
export default function UsagePage() {
  const { compare: t } = c;
  return (
    <PageShell>
      <PageHero eyebrow={c.eyebrow} title={c.title} tight />

      {/* ① 둘 다 무료 */}
      {/* 메모 328: 회색 면 대신 위아래가 흰 바탕과 이어지는 연보라 번짐(.band-glow) */}
      <section data-section="Free" aria-label={c.free.title} className="band-glow py-16 md:py-24">
        <div className="container-layout">
          <Reveal as="div" className="grid gap-3 rounded-3xl bg-bg-primary p-3 lg:grid-cols-2">
            {/* 메모 327: 흰 캡슐 없이 두 줄 사이는 구분선 · 메모 330: 칸의 보라 그라데이션 배경도 제거(흰 카드 위에 바로) */}
            <div className="flex flex-col justify-center divide-y divide-(--color-border-default) px-6 py-4 md:px-10 md:py-6">
              {c.plans.map((p) => (
                <div key={p.key} className="flex items-center justify-between gap-4 py-6">
                  <span className="text-title-sm font-bold text-text-primary">{p.name}</span>
                  <span className="text-title-lg font-bold text-text-brand">{p.price}</span>
                </div>
              ))}
            </div>
            {/* 메모 326: '둘 다 무료로 할 수 있어요' 제목 삭제(구간 이름은 화면 낭독기용 aria-label로만) */}
            <div className="flex items-center px-5 pb-6 pt-4 md:px-10 md:py-10">
              <ul className="grid w-full gap-5 sm:grid-cols-2">
                {c.free.items.map((it) => (
                  <li key={it.title} className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-violet-50 text-icon-brand">
                      <Icon name={it.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-body-md font-semibold text-text-primary">{it.title}</span>
                      <span className="mt-0.5 block text-body-sm text-text-secondary">{it.desc}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ② 가입하면 달라지는 것 */}
      <section data-section="Compare" className="container-layout pt-(--split-gap)">
        <BlockTitle lines={t.title} />
        {/* 768 미만: 표 대신 항목마다 '이름 → 비회원 | Studio 회원' 두 칸(좁은 화면에서 첫 열이 한 글자 폭으로 눌리지 않게) */}
        <Reveal className="md:hidden">
          <div className="mt-10 rounded-3xl bg-(--color-canvas) p-2">
            <div className="rounded-2xl bg-bg-primary">
              <div className="grid grid-cols-2 gap-3 border-b border-(--color-canvas-strong) px-5 pb-3 pt-5 text-body-md font-bold text-text-primary">
                {c.plans.map((p) => (
                  <span key={p.key}>{p.name}</span>
                ))}
              </div>
              <dl>
                {t.rows.map((r) => (
                  <div key={r.key} className="border-b border-(--color-canvas) px-5 py-4">
                    <dt className="text-body-sm font-semibold text-text-tertiary">{r.label}</dt>
                    <dd className="mt-1.5 grid grid-cols-2 gap-3 text-body-md">
                      <span className="text-text-secondary">
                        <span className="sr-only">{c.plans[0].name} </span>
                        {r.guest}
                      </span>
                      <span className="font-semibold text-text-brand">
                        <span className="sr-only">{c.plans[1].name} </span>
                        {r.member}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-3 p-5">
                <PlanCta cta={t.cta.guest} pick={false} />
                <PlanCta cta={t.cta.member} current={t.cta.current} pick />
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal className="max-md:hidden">
          <div className="mt-10 rounded-3xl bg-(--color-canvas) p-2">
            <table className="w-full rounded-2xl bg-bg-primary text-left">
              <thead>
                <tr className="border-b border-(--color-canvas-strong)">
                  <th scope="col" className="w-1/3 px-6 pb-3 pt-5 text-body-sm font-semibold text-text-tertiary">
                    {t.rowHead}
                  </th>
                  {c.plans.map((p) => (
                    <th key={p.key} scope="col" className="w-1/3 px-6 pb-3 pt-5 text-body-md font-bold text-text-primary">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.rows.map((r) => (
                  <tr key={r.key} className="border-b border-(--color-canvas)">
                    <th scope="row" className="whitespace-nowrap px-6 py-5 text-body-md font-semibold text-text-secondary">
                      {r.label}
                    </th>
                    <td className="px-6 py-5 text-body-md text-text-secondary">{r.guest}</td>
                    <td className="px-6 py-5 text-body-md font-semibold text-text-brand">{r.member}</td>
                  </tr>
                ))}
                <tr>
                  <td className="px-6 py-5" />
                  <td className="px-6 py-5">
                    <PlanCta cta={t.cta.guest} pick={false} />
                  </td>
                  <td className="px-6 py-5">
                    <PlanCta cta={t.cta.member} current={t.cta.current} pick />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      {/* ③ 이용 방법 알아보기 */}
      <section data-section="HowTo" className="container-layout pt-(--split-gap)">
        <BlockTitle lines={c.howTo.title} />
        <Reveal className="mt-10">
          <StartTutorial inline />
        </Reveal>
      </section>

      {/* ④ 자주 묻는 질문 */}
      <section data-section="UsageFaq" className="container-layout grid gap-12 py-(--split-gap) lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <BlockTitle lines={c.faqTitle} />
        <Accordion items={c.faq} />
      </section>
    </PageShell>
  );
}
