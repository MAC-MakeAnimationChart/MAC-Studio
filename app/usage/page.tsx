import type { Metadata } from "next";
import { Check } from "lucide-react";
import { BlockTitle, PageHero } from "@/components/page-parts";
import { Faq } from "@/components/home/faq";
import { PlanCta } from "@/components/plan-cta";
import { Reveal } from "@/components/reveal";
import { STUDIO_CATALOG } from "@/lib/chart-catalog";
import { pageMetadata } from "@/lib/seo";
import { usageContent } from "@/lib/usage-content";

export const metadata: Metadata = pageMetadata("/usage");

const c = usageContent(STUDIO_CATALOG.filter((i) => i.available).length);

// 1) both are free  2) what changes when you sign up (one comparison table)  3) questions.
export default function UsagePage() {
  return (
    <main className="text-[color:var(--c-text-0c1b4c)]">
      <PageHero eyebrow={c.eyebrow} title={c.title} />

      <section
        aria-label="둘 다 무료로 할 수 있어요"
        className="bg-[var(--canvas)] py-16 md:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <Reveal className="grid gap-3 rounded-3xl bg-[color:var(--c-bg-ffffff)] p-3 lg:grid-cols-2">
            <div className="flex flex-col justify-center divide-y divide-[color:var(--c-border-e3e6f0)] px-6 py-4 md:px-10 md:py-6">
              {c.plans.map((p) => (
                <div
                  key={p.key}
                  className="flex items-center justify-between gap-4 py-6"
                >
                  <span className="text-[17px] font-bold">{p.name}</span>
                  <span className="text-[28px] font-bold text-[color:var(--violet-500)]">
                    {p.price}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center px-5 pt-4 pb-6 md:px-10 md:py-10">
              <ul className="grid w-full gap-5 sm:grid-cols-2">
                {c.free.map((it) => (
                  <li key={it.title} className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[color:var(--violet-50)] text-[color:var(--violet-500)]">
                      <Check size={20} aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold">
                        {it.title}
                      </span>
                      <span className="mt-0.5 block text-[14px] text-[color:var(--c-text-7b8497)]">
                        {it.desc}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-5 pt-24 sm:px-8 sm:pt-32">
        <BlockTitle lines={c.compareTitle} />
        {/* phones: one block per row (name, then 비회원 | Studio 회원) so the first column is not squeezed */}
        <Reveal className="md:hidden">
          <div className="mt-10 rounded-3xl bg-[var(--canvas)] p-2">
            <div className="rounded-2xl bg-[color:var(--c-bg-ffffff)]">
              <div className="grid grid-cols-2 gap-3 border-b border-[color:var(--c-border-e3e6f0)] px-5 pt-5 pb-3 text-[16px] font-bold">
                {c.plans.map((p) => (
                  <span key={p.key}>{p.name}</span>
                ))}
              </div>
              <dl>
                {c.rows.map((r) => (
                  <div
                    key={r.key}
                    className="border-b border-[color:var(--c-border-e3e6f0)] px-5 py-4"
                  >
                    <dt className="text-[14px] font-semibold text-[color:var(--c-text-7b8497)]">
                      {r.label}
                    </dt>
                    <dd className="mt-1.5 grid grid-cols-2 gap-3 text-[15px]">
                      <span className="text-[color:var(--c-text-4a5272)]">
                        <span className="sr-only">{c.plans[0].name} </span>
                        {r.guest}
                      </span>
                      <span className="font-semibold text-[color:var(--violet-500)]">
                        <span className="sr-only">{c.plans[1].name} </span>
                        {r.member}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="grid grid-cols-2 gap-3 p-5">
                <PlanCta cta={c.cta.guest} pick={false} />
                <PlanCta cta={c.cta.member} current={c.cta.current} pick />
              </div>
            </div>
          </div>
        </Reveal>
        <Reveal className="max-md:hidden">
          <div className="mt-10 rounded-3xl bg-[var(--canvas)] p-2">
            <table className="w-full rounded-2xl bg-[color:var(--c-bg-ffffff)] text-left">
              <thead>
                <tr className="border-b border-[color:var(--c-border-e3e6f0)]">
                  <th
                    scope="col"
                    className="w-1/3 px-6 pt-5 pb-3 text-[14px] font-semibold text-[color:var(--c-text-7b8497)]"
                  >
                    {c.rowHead}
                  </th>
                  {c.plans.map((p) => (
                    <th
                      key={p.key}
                      scope="col"
                      className="w-1/3 px-6 pt-5 pb-3 text-[16px] font-bold"
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr
                    key={r.key}
                    className="border-b border-[color:var(--c-border-e3e6f0)]"
                  >
                    <th
                      scope="row"
                      className="px-6 py-5 text-[16px] font-semibold whitespace-nowrap text-[color:var(--c-text-4a5272)]"
                    >
                      {r.label}
                    </th>
                    <td className="px-6 py-5 text-[16px] text-[color:var(--c-text-4a5272)]">
                      {r.guest}
                    </td>
                    <td className="px-6 py-5 text-[16px] font-semibold text-[color:var(--violet-500)]">
                      {r.member}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="px-6 py-5" />
                  <td className="px-6 py-5">
                    <PlanCta cta={c.cta.guest} pick={false} />
                  </td>
                  <td className="px-6 py-5">
                    <PlanCta cta={c.cta.member} current={c.cta.current} pick />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-[1200px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <BlockTitle lines={c.faqTitle} />
        <Faq items={c.faq} tone="light" />
      </section>
    </main>
  );
}
