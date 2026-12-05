"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { DataChart, DEFAULT_OPTS } from "./DataChart";
import { kindDefaults } from "./DataChartPlus";
import { byFamily, CATALOG, FAMILIES, samplePreview, TOTAL, type ChartFamily, type ChartType } from "@/lib/chartCatalog";
import { chartsPage as c } from "@/content/pages";

/**
 * ChartCatalog — 전체 차트 28종(팀 서비스 MAC Studio '지원하는 차트'와 같은 이름·분류·순서, lib/chartCatalog).
 * 위: 분류 칩(전체 28 · 막대형 7 …) / 아래: 분류 이름(메모 226: 개수 표시 없음).
 *  - 이용 가능 차트: 토스 광고 카드 문법(회색 판 + 흰 카드 속 차트) — 샘플 데이터로 그린 실제 편집 툴 차트(DataChart). 12/04부터 28종 모두
 *  - 준비 중 차트(종류가 정해지지 않은 항목이 생기면): 잠금 아이콘 + 이름 + 영어 이름 + '준비 중'
 * 필터는 눌린 상태를 aria-pressed로 알려요.
 */
function Thumb({ t, name }: { t: ChartType; name: string }) {
  const s = samplePreview(t);
  return (
    <DataChart
      kind={t}
      {...s}
      title={name}
      bg="var(--color-bg-primary)"
      opts={{ ...DEFAULT_OPTS, ...kindDefaults(t), showTitle: false, legend: false, axisSize: 22 }}
      crop
      still
    />
  );
}

export function ChartCatalog() {
  const [cat, setCat] = useState<ChartFamily | "all">("all");
  const filters = [{ key: "all" as const, name: c.all, n: TOTAL }, ...FAMILIES.map((f) => ({ key: f.key, name: f.name, n: CATALOG.filter((i) => i.family === f.key).length }))];
  const shown = byFamily().filter((g) => cat === "all" || g.key === cat);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="차트 분류">
        {filters.map((f) => {
          const on = f.key === cat;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={on}
              onClick={() => setCat(f.key)}
              className={`inline-flex h-(--control-md) items-center gap-1.5 rounded-pill px-4 text-body-sm font-semibold transition-colors duration-200 ${
                on ? "bg-bg-inverse text-text-on-inverse" : "bg-bg-control-subtle text-text-primary hover:bg-grey-200"
              }`}
            >
              {f.name}
              <span className={`tabular-nums ${on ? "text-text-on-inverse" : "text-text-secondary"}`}>{f.n}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col gap-16">
        {shown.map((g) => {
          const live = g.items.filter((i) => i.type);
          const soon = g.items.filter((i) => !i.type);
          return (
            <section key={g.key} aria-labelledby={`cat-${g.key}`}>
              {/* 메모 226·230·233: 분류 옆 '이용 가능 n/m' 삭제 */}
              <h3 id={`cat-${g.key}`} className="text-title-md text-text-primary">
                {g.name}
              </h3>
              {live.length > 0 && (
                <Reveal key={`${cat}-${g.key}-live`}>
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {live.map((it, k) => (
                      <li key={it.id} style={{ "--i": k } as React.CSSProperties} className="rv-child flex flex-col rounded-3xl bg-(--color-canvas) p-3">
                        <span className="block overflow-hidden rounded-2xl bg-bg-primary p-2">
                          <Thumb t={it.type as ChartType} name={it.name} />
                        </span>
                        <span className="px-3 pb-3 pt-4">
                          {/* 메모 227·231·234: '이용 가능' 칩 · 어울리는 데이터 줄 삭제 */}
                          <span className="block text-title-sm text-text-primary">{it.name}</span>
                          <span className="mt-1 block text-body-sm text-text-secondary">{it.desc}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
              {soon.length > 0 && (
                <Reveal key={`${cat}-${g.key}-soon`}>
                  <ul className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${live.length ? "mt-4" : "mt-5"}`}>
                    {soon.map((it, k) => (
                      <li key={it.id} style={{ "--i": k } as React.CSSProperties} className="rv-child flex items-center gap-4 rounded-2xl bg-(--color-canvas) p-4">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-primary text-grey-400">
                          <Icon name="lock" size={20} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-label-md text-text-primary">{it.name}</span>
                          <span className="block truncate text-caption text-text-secondary">{it.en}</span>
                        </span>
                        <Chip tone="plain">{c.soonLabel}</Chip>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
