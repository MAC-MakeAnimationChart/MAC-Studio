"use client";

import {
  CHART_FAMILIES,
  STUDIO_CATALOG,
  type ChartFamily,
} from "@/lib/chart-catalog";

export type FamilyFilter = "전체" | ChartFamily;

// The row of category buttons above a chart list: 전체 · 막대형 · 선·면적형 · ... with how many
// charts each holds. Used by the home page list and the studio chart picker.
export function FamilyTabs({
  value,
  onChange,
}: {
  value: FamilyFilter;
  onChange: (value: FamilyFilter) => void;
}) {
  const tabs: FamilyFilter[] = ["전체", ...CHART_FAMILIES];
  const count = (tab: FamilyFilter) =>
    tab === "전체"
      ? STUDIO_CATALOG.length
      : STUDIO_CATALOG.filter((c) => c.family === tab).length;

  return (
    <div role="group" aria-label="차트 분류" className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const on = value === tab;
        return (
          <button
            key={tab}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(tab)}
            className={`rounded-full px-4 py-2 text-[14px] font-semibold transition ${on ? "bg-[color:var(--c-text-0c1b4c)] text-[color:var(--c-bg-ffffff)]" : "bg-[var(--control-subtle)] text-[color:var(--c-text-0c1b4c)] hover:opacity-80"}`}
          >
            {tab}{" "}
            <span
              className={
                on ? "opacity-70" : "text-[color:var(--c-text-7b8497)]"
              }
            >
              {count(tab)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
