import { pageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";
import { BlockTitle, MediaPanel, PageHero, PageShell, SplitList, SplitRow } from "@/components/page/PageParts";
import { ChartNeedsMock, SheetCellMock, SheetHeaderMock, SheetMergeMock } from "@/components/mock/SheetMock";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { AiPrompt, ChartNeeds, ProblemCases } from "@/components/page/GuideExtras";
import { guidePage as c } from "@/content/pages";

export const metadata = pageMetadata("/guide/data");

const MEDIA: Record<string, ReactNode> = {
  header: <SheetHeaderMock />,
  cell: <SheetCellMock />,
  merge: <SheetMergeMock />,
  needs: <ChartNeedsMock />,
};

export default function DataGuidePage() {
  return (
    <PageShell>
      <PageHero eyebrow={c.eyebrow} title={c.title}>
        {/* 한눈에: 형식 · 크기 · 처리하는 곳 */}
        <dl className="grid gap-px overflow-hidden rounded-2xl border border-border-default bg-border-default sm:grid-cols-3">
          {c.facts.map((f, i) => (
            <Reveal key={f.k} delay={i * 80} className="bg-bg-primary px-6 py-6 md:px-8">
              <dt className="text-body-sm text-text-secondary">{f.k}</dt>
              <dd className="mt-1 text-title-lg text-text-primary">{f.v}</dd>
            </Reveal>
          ))}
        </dl>
      </PageHero>

      <SplitList>
        {c.rows.map((r) => (
          <SplitRow key={r.key} step={r.step} title={r.title} desc={r.desc} link={r.link} media={<MediaPanel>{MEDIA[r.key]}</MediaPanel>} />
        ))}
      </SplitList>

      {/* 자주 생기는 문제와 고치는 법(12/01 팀 서비스 안내와 같은 다섯 가지) */}
      <section data-section="Problems" className="container-layout pb-(--split-gap)">
        <BlockTitle lines={[c.problemsTitle]} />
        <ProblemCases />
      </section>

      {/* 차트마다 필요한 표 */}
      <section data-section="ChartNeeds" className="container-layout pb-(--split-gap)">
        <BlockTitle lines={c.needsTitle.split("\n")} />
        <ChartNeeds />
      </section>

      {/* 예시 파일 */}
      <section data-section="Samples" className="container-layout pb-(--split-gap)">
        <BlockTitle lines={[c.samplesTitle]} />
        <Reveal>
        <ul className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {c.samples.map((s, k) => (
            <li key={s.file} className="rv-child min-w-0" style={{ "--i": k } as React.CSSProperties}>
              <a
                href={`/samples/${s.file}`}
                download
                className="group flex items-center gap-4 rounded-xl border border-border-default bg-bg-primary p-5 transition-colors duration-200 hover:border-border-strong"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-tertiary text-icon-strong">
                  <Icon name="file" size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-label-md text-text-primary">{s.name}</span>
                  <span className="block truncate text-caption text-text-secondary">
                    {s.file} · {s.meta} · {s.chart}
                  </span>
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md text-icon-secondary transition-colors group-hover:bg-bg-tertiary group-hover:text-icon-primary">
                  <Icon name="download" size={20} label={`${s.name} 샘플 다운로드`} />
                </span>
              </a>
            </li>
          ))}
        </ul>
        </Reveal>
      </section>

      {/* 표 정리를 AI에게 맡기기 */}
      <section data-section="AiPrompt" className="container-layout pb-(--split-gap)">
        <BlockTitle lines={[c.ai.title]} />
        <AiPrompt />
      </section>

      {/* 메모 245: 끝 바로가기 카드 2장 삭제 */}
    </PageShell>
  );
}
