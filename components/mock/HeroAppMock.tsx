import type { CSSProperties } from "react";
import { Logo } from "@/components/brand/logo";
import { ChartGlyph } from "@/components/ui/ChartGlyph";
import { Icon } from "@/components/ui/Icon";
import { byFamily, LIVE, type ChartType } from "@/lib/chartCatalog";
import { startPage } from "@/content/pages";

const ed = startPage.editor;

/**
 * HeroAppMock — 히어로 첫 화면의 서비스 화면 목업(메모 115, 핀 890164682609421741 'Salezy' 구성).
 * 첫 화면엔 흰 바탕 위 가운데 제목 아래 이 앱 창만 보이고(보라 화면은 창 뒤에 숨어 있음), 스크롤하면 창 뒤에서 보라 화면이 펼쳐져요.
 * 가운데 막대 차트의 막대 8개가 떠올라 가늘어지며 다음 섹션(스토리)의 세로선이 돼요(Hero.tsx).
 * 설계 크기 1120×700(HERO_MOCK)으로 그리고 화면 폭에 맞게 통째로 줄여요(Hero.tsx).
 * 12/03 사용자: 실제 편집 툴(EditorTool)과 모양을 맞췄어요 — 위 막대 가운데 '차트 | 데이터셋' 탭, 왼쪽 데이터셋(파일 + 파일 변경) ·
 *   차트 유형(분류별 아이콘 목록), 가운데 차트 판(굵은 제목 하나, 위 여백을 줄인 새 차트 판) · 요약 3칸(항목 수 · 평균값 · 최댓값) · 표,
 *   오른쪽 차트 설정(접는 묶음 제목 + 회색 입력 칸 + 색 8개).
 */

export const HERO_MOCK = { w: 1120, h: 700, frameR: 24, card: { w: 348, h: 308, pad: 24 } };

/** 왼쪽 차트 유형 = 편집 툴과 같은 목록(분류 이름 + 아이콘 칸 + 이름). 첫 화면 높이에 들어가는 만큼만 보여요 */
const FAMILIES = byFamily(LIVE).map((g) => ({ key: g.key, name: g.name, items: g.items.map((it) => ({ type: it.type as ChartType, name: it.name })) }));
/** 막대 8개 = 스토리 세로선 8개(STORY_LINES). 값은 화면 예시일 뿐 실제 통계가 아니에요 */
export const HERO_BARS = [0.45, 0.62, 0.52, 0.78, 0.66, 1, 0.72, 0.84];
export const HERO_BAR_HI = 5; // 토스 차트처럼 하나만 보라
const HOURS = HERO_BARS.map((v) => (v * 12.6).toFixed(1));
const ROWS = HOURS.slice(0, 5).map((h, i) => [`${i + 1}주`, h, String([148, 171, 166, 182, 176][i])]);
/** 요약 칸(편집 툴과 같은 항목 수 · 평균값 · 최댓값) — 막대 값에서 계산 */
const AVG = (HOURS.reduce((n, h) => n + Number(h), 0) / HOURS.length).toFixed(1);
const MAX = Math.max(...HOURS.map(Number)).toFixed(1);

/** 차트 판 — 편집 툴 차트 판(DataChart)과 같은 문법: 굵은 제목 하나 + 둥근 막대(위 옅고 아래 진한 그라데이션, 하나만 보라) + 가로축 이름.
 *  위 · 아래 여백을 같게(12/03 사용자: 위가 길어 보이던 것 좁힘). 막대는 DOM이라 위치를 재서 스토리 세로선으로 이어요 */
function BarChartCard({ barRef }: { barRef?: (i: number) => (el: HTMLSpanElement | null) => void }) {
  const { w, h, pad } = HERO_MOCK.card;
  return (
    <div className="flex flex-col rounded-xl bg-bg-primary" style={{ width: w, height: h, padding: pad }}>
      <p className="text-label-md font-bold text-text-primary">주차별 이용 시간(시간)</p>
      <div className="mt-auto flex h-[200px] items-end justify-between px-1">
        {HERO_BARS.map((v, i) => (
          <span key={i} className="flex flex-col items-center gap-2">
            <span ref={barRef?.(i)} className={`block w-[26px] rounded-md ${i === HERO_BAR_HI ? "bar-grad-hi" : "bar-grad-base"}`} style={{ height: v * 164 }} />
            <span className={i === HERO_BAR_HI ? "font-bold text-text-primary" : "text-text-secondary"}>{i + 1}주</span>
          </span>
        ))}
      </div>
    </div>
  );
}

const field = "mt-1 flex h-8 items-center justify-between rounded-md bg-(--color-canvas) px-2.5";
function Group({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-t border-(--color-canvas) py-3 first:border-t-0 first:pt-0">
      <p className="flex items-center justify-between font-bold text-text-primary">
        {title}
        <Icon name="chevronDown" size={16} className={`text-icon-secondary ${children ? "rotate-180" : ""}`} />
      </p>
      {children && <div className="mt-3 flex flex-col gap-3">{children}</div>}
    </div>
  );
}

export function HeroAppMock({ frame, barRef }: { frame?: CSSProperties; barRef?: (i: number) => (el: HTMLSpanElement | null) => void }) {
  return (
    // 테(레퍼런스: 반투명 흰 테 + 흐림) 안에 흰 앱 창 — 테 색은 Hero가 흰 바탕 → 보라 하늘에 맞춰 바꿔요
    <div aria-hidden className="rounded-xl border p-2 backdrop-blur-md" style={{ width: HERO_MOCK.w + 16, height: HERO_MOCK.h + 16, ...frame }}>
      <div className="flex h-full flex-col overflow-hidden rounded-lg bg-bg-primary text-caption text-text-primary">
        {/* 위 막대: 로고 | 파일 이름 · 가운데 탭 · 저장 · 다운로드 */}
        <div className="grid h-12 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5">
          <span className="flex min-w-0 items-center gap-3">
            <Logo className="h-4 w-auto" />
            <span aria-hidden className="h-3.5 w-px bg-(--color-canvas-strong)" />
            <span className="truncate text-label-md font-bold">survey_2026.csv</span>
          </span>
          <span className="grid grid-cols-2 gap-0.5 rounded-md bg-(--color-canvas) p-0.5 text-center font-semibold">
            <span className="rounded-sm bg-bg-primary px-4 py-1 text-text-primary">{ed.tabs.chart}</span>
            <span className="px-4 py-1 text-text-secondary">{ed.tabs.data}</span>
          </span>
          <span className="flex items-center justify-end gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-sm bg-(--color-canvas) px-2.5 py-1.5 font-semibold text-text-primary">
              <Icon name="folder" size={16} className="text-icon-secondary" />
              {ed.save}
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm bg-gradient-brand px-2.5 py-1.5 font-semibold text-text-on-brand">
              <Icon name="download" size={16} />
              {ed.download}
            </span>
          </span>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[200px_1fr_248px]">
          {/* 왼쪽: 데이터셋 · 차트 유형(편집 툴과 같은 목록) */}
          <aside className="flex min-h-0 flex-col gap-4 overflow-hidden bg-bg-primary px-3 py-4">
            <div>
              <p className="px-2 font-semibold text-text-tertiary">{ed.datasets}</p>
              <ul className="mt-1.5 flex flex-col gap-0.5">
                <li className="flex items-center rounded-md bg-violet-50 px-2.5 py-2 font-semibold text-text-brand">
                  <span className="fade-end min-w-0 flex-1">survey_2026.csv</span>
                </li>
                <li className="flex items-center gap-2 rounded-md px-2.5 py-2 text-text-secondary">
                  <Icon name="plus" size={16} className="shrink-0" />
                  {ed.newFile}
                </li>
              </ul>
            </div>
            <div className="fade-bottom flex min-h-0 flex-col gap-2">
              <p className="px-2 font-semibold text-text-tertiary">{ed.kinds}</p>
              {FAMILIES.map((g) => (
                <div key={g.key}>
                  <p className="px-2 text-text-tertiary">{g.name}</p>
                  <div className="mt-1 flex flex-col">
                    {g.items.map((it) => {
                      const on = it.type === "bar";
                      return (
                        <span key={it.type} className={`flex items-center gap-2 rounded-md px-2 py-1 ${on ? "bg-violet-50 font-bold text-text-brand" : "text-text-secondary"}`}>
                          <span className={`flex size-6 shrink-0 items-center justify-center rounded-sm ${on ? "bg-bg-primary text-icon-brand" : "bg-(--color-canvas) text-icon-secondary"}`}>
                            <ChartGlyph type={it.type} size={16} />
                          </span>
                          <span className="truncate">{it.name}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* 가운데: 차트 판 + 요약 + 데이터 표 */}
          <main className="flex min-w-0 flex-col gap-4 bg-(--color-canvas) p-6">
            <div className="flex gap-4">
              <BarChartCard barRef={barRef} />
              <div className="flex min-w-0 flex-1 flex-col gap-4">
                {[
                  { k: ed.stats.count, v: `${HERO_BARS.length}개` },
                  { k: ed.stats.avg, v: AVG },
                  { k: ed.stats.max, v: MAX },
                ].map((s) => (
                  <div key={s.k} className="flex flex-1 flex-col justify-center rounded-xl bg-bg-primary px-5 py-3">
                    <p className="text-text-secondary">{s.k}</p>
                    <p className="mt-1 text-title-md font-bold tabular-nums">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden rounded-xl bg-bg-primary px-2">
              <div className="grid grid-cols-3 border-b border-(--color-canvas-strong) px-4 py-2.5 font-semibold text-text-tertiary">
                <span>주차</span>
                <span className="text-text-brand">이용 시간(시간)</span>
                <span>응답 수(명)</span>
              </div>
              {ROWS.map((r) => (
                <div key={r[0]} className="grid grid-cols-3 border-b border-(--color-canvas) px-4 py-2.5 tabular-nums last:border-b-0">
                  {r.map((c, i) => (
                    <span key={i} className={i === 1 ? "font-semibold text-text-primary" : "text-text-secondary"}>
                      {c}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </main>

          {/* 오른쪽: 차트 설정(편집 툴과 같은 접는 묶음) */}
          <aside className="flex flex-col overflow-hidden bg-bg-primary px-4 py-4">
            <p className="pb-3 text-label-md font-bold">{ed.settings}</p>
            <Group title={ed.groups.data}>
              {[
                [ed.label, "주차"],
                [ed.value, "이용 시간(시간)"],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-text-secondary">{k}</p>
                  <p className={field}>
                    {v}
                    <Icon name="chevronDown" size={16} className="text-icon-secondary" />
                  </p>
                </div>
              ))}
            </Group>
            <Group title={ed.groups.color}>
              <div className="grid grid-cols-9 gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <span key={n} className="flex aspect-square items-center justify-center rounded-full text-text-on-brand" style={{ background: `var(--color-chart-${n})` }}>
                    {n === 1 && <Icon name="checkCircle" size={16} />}
                  </span>
                ))}
                <span className="flex aspect-square items-center justify-center rounded-full bg-(--color-canvas) text-icon-secondary">
                  <Icon name="palette" size={16} />
                </span>
              </div>
            </Group>
            <Group title={ed.groups.bar}>
              {[
                [ed.corner.label, ed.corner.options[0]],
                [ed.highlight.label, ed.highlight.options[0]],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-text-secondary">{k}</p>
                  <p className={field}>
                    {v}
                    <Icon name="chevronDown" size={16} className="text-icon-secondary" />
                  </p>
                </div>
              ))}
            </Group>
            <Group title={ed.groups.axis} />
            <Group title={ed.groups.legend} />
          </aside>
        </div>
      </div>
    </div>
  );
}
