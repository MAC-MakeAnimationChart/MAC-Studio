import { countryKey, koreanName } from "@/lib/countries";
import { WorldShapes } from "./WorldShapes";
import { smoothPath } from "@/lib/tossCharts";
import type { PlusType } from "@/lib/chartCatalog";
import type { Align, ChartOpts, Series } from "./DataChart";
import {
  W,
  PAD_X,
  INK,
  MUTED,
  LABEL,
  STRONG,
  ON,
  ON_TINT,
  LEGEND_GAP,
  w,
  f,
  chartVar,
  mix,
  toned,
  seriesColors,
  tw,
  fit,
  fmt,
  sector,
  topRound,
  niceStep,
  scale,
  highlightIndex,
  Axis,
  XLabels,
  Pill,
  pillWidth,
  LegendRow,
  legendLines,
  type Box,
  type Legend,
} from "./chartKit";

/**
 * DataChartPlus — 12/04 새로 그린 16종. 기존 12종(DataChart)과 같은 판(960×600) · 같은 머리(제목 · 범례 알약) · 같은 문법:
 *  - 막대 · 상자 · 모양: 위 옅고 아래 진한 그라데이션(g0 · s0), 아래에 바탕색 판을 먼저 깔아 격자선이 비치지 않게
 *  - 가로 막대(간트 · 레이스): 왼→오 진해지는 그라데이션(선 차트 선과 같은 방향), 끝이 둥근 알약 모양
 *  - 칸(히트맵 · 상관 · 지도 · 트리맵): 고른 색을 바탕색과 섞어 단계, 위로 은은한 빛(sheen) · 둥근 모서리 · 바탕색 틈
 *  - 고리(선버스트): 원형 · 도넛과 같은 조각 그라데이션 + 흰 틈 + 가운데 합계
 *  - 값은 굵게(막대 안 아래 · 상자 위 · 끝점 알약), 축 이름 · 눈금은 기존 Axis · XLabels 그대로
 * 계산(구간 · 밀도 · 사분위 · 생키 배치 · 트리맵 분할 · 국가 이름)은 팀 서비스(MAC Studio) 차트 코드와 같은 방식이에요.
 * 색은 모두 토큰(var(--color-…))과 color-mix — 내려받을 때 lib/exportChart가 실제 색으로 바꿔요.
 */

export const PLUS_KINDS: PlusType[] = ["histogram", "density", "box", "violin", "strip", "scatter", "bubble", "heatmap", "corr", "radar", "gantt", "sankey", "race", "choropleth", "treemap", "sunburst"];
export const isPlus = (k: string): k is PlusType => (PLUS_KINDS as string[]).includes(k);
/** 색 단계 범례(가운데 그라데이션 알약)를 쓰는 차트 */
export const isScaleKind = (k: string) => k === "heatmap" || k === "corr" || k === "choropleth";
/** 범례를 차트가 직접 그리는 차트(원형 · 도넛처럼) */
export const ownLegend = (k: string) => k === "sunburst";

/** 팀 서비스처럼 범례를 쓰지 않는 차트(이름이 그림 옆에 바로 붙어요) */
export const noLegend = (k: string) => k === "gantt" || k === "sankey" || k === "race" || k === "scatter";

/**
 * 편집 툴 설정 칸 — 새 16종마다 실제로 그림에 쓰는 옵션만 보여요
 *  axes: 축 설정(글자 크기 · 굵게) · grid · ticks · axisTitle · xDir: 축 안의 각 칸 · corner: 모서리 · width: 너비 슬라이더 이름
 *  highlight: 항목 강조 · points: 데이터 점 · shape: 모양 묶음 이름
 */
export type PlusUi = { axes?: boolean; grid?: boolean; ticks?: boolean; axisTitle?: boolean; xDir?: boolean; corner?: boolean; width?: "bar" | "box" | "violin"; highlight?: boolean; points?: boolean; shape: "bar" | "line" | "round" | "box" | "violin" | "dot" | "cell" | "flow" };
export const PLUS_UI: Record<PlusType, PlusUi> = {
  histogram: { axes: true, grid: true, ticks: true, corner: true, highlight: true, shape: "bar" },
  density: { axes: true, shape: "line" },
  box: { axes: true, grid: true, ticks: true, xDir: true, corner: true, width: "box", shape: "box" },
  violin: { axes: true, grid: true, ticks: true, xDir: true, width: "violin", shape: "violin" },
  strip: { axes: true, grid: true, ticks: true, xDir: true, shape: "dot" },
  scatter: { axes: true, grid: true, ticks: true, axisTitle: true, shape: "dot" },
  bubble: { axes: true, grid: true, ticks: true, axisTitle: true, shape: "dot" },
  heatmap: { axes: true, corner: true, shape: "cell" },
  corr: { axes: true, corner: true, shape: "cell" },
  radar: { axes: true, ticks: true, points: true, highlight: true, shape: "line" },
  gantt: { axes: true, grid: true, corner: true, width: "bar", shape: "bar" },
  sankey: { axes: true, shape: "flow" },
  race: { axes: true, corner: true, width: "bar", shape: "bar" },
  choropleth: { shape: "cell" },
  treemap: { corner: true, shape: "round" },
  sunburst: { shape: "round" },
};

/** 차트 종류를 처음 고를 때 켜 두는 옵션(숫자 위치가 곧 의미인 차트는 눈금 · 축 이름이 있어야 읽혀요) */
export function kindDefaults(k: string): Partial<ChartOpts> {
  if (k === "scatter" || k === "bubble") return { ticks: true, axisTitle: true };
  if (k === "box" || k === "violin" || k === "strip") return { ticks: true };
  return {};
}

export type PlusData = {
  labels: string[];
  series: Series[];
  valueName: string;
  x?: number[];
  xName?: string;
  sizes?: number[];
  sizeName?: string;
  starts?: number[];
  ends?: number[];
  targets?: string[];
  groups?: string[];
  /** 바 차트 레이스: 보여 줄 시점(행, 0부터 · 소수면 두 시점 사이) — 비우면 마지막 */
  frame?: number;
};
type Anim = (c: string) => string | undefined;
type Ctx = PlusData & {
  kind: PlusType;
  o: ChartOpts;
  bg: string;
  id: (n: string) => string;
  anim: Anim;
  /** 그림 칸(축 이름 · 눈금 전) */
  area: Box;
  base: string;
  colors: string[];
  /** 색 단계 범례 자리(위 · 아래 줄) */
  scaleAt?: { y: number; align: Align; pillH: number };
  headBottom: number;
  /** 원형 · 도넛과 같은 '기타' 말(선버스트 범례가 길 때) */
  otherLabel: string;
};

const H = 600;
const DAY_MS = 86_400_000;
const clean = (v: number) => Number(v.toPrecision(12));
const finite = (vs: number[]) => vs.filter((v) => Number.isFinite(v));

/* ───────────── 계산(팀 서비스 차트 코드와 같은 방식) ───────────── */

function extent(values: number[]): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return lo <= hi ? [lo, hi] : [0, 0];
}
/** Excel QUARTILE.INC와 같은 보간(sorted = 오름차순) */
function quantile(sorted: number[], p: number) {
  const at = (sorted.length - 1) * p;
  const below = Math.floor(at);
  const above = Math.min(below + 1, sorted.length - 1);
  return sorted[below] + (sorted[above] - sorted[below]) * (at - below);
}
/** 묶음(항목 열)별 값 — 처음 나온 순서 */
function groupValues(labels: string[], values: number[]) {
  const groups = new Map<string, number[]>();
  labels.forEach((label, i) => {
    if (!Number.isFinite(values[i])) return;
    const name = (label ?? "").trim() || "(비어 있음)";
    const list = groups.get(name);
    if (list) list.push(values[i]);
    else groups.set(name, [values[i]]);
  });
  return { names: [...groups.keys()], values: [...groups.values()].map((v) => v.sort((a, b) => a - b)) };
}
/** 사분위 + 1.5 IQR 수염(Tukey), 그 밖은 따로 점 */
function boxStats(sorted: number[]) {
  const q1 = quantile(sorted, 0.25);
  const median = quantile(sorted, 0.5);
  const q3 = quantile(sorted, 0.75);
  const reach = (q3 - q1) * 1.5;
  const inside = sorted.filter((v) => v >= q1 - reach && v <= q3 + reach);
  const low = Math.min(q1, inside[0] ?? q1);
  const high = Math.max(q3, inside[inside.length - 1] ?? q3);
  return { q1, median, q3, low, high, outliers: sorted.filter((v) => v < low || v > high) };
}
/** 같은 자리(2px)에 겹치는 점은 하나만 */
function uniqueDots<T extends { x: number; y: number }>(dots: T[]) {
  const seen = new Set<string>();
  return dots.filter(({ x, y }) => {
    const key = `${Math.round(x / 2)},${Math.round(y / 2)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
/** 실버먼 규칙 대역폭 */
function bandwidth(sorted: number[]) {
  const n = sorted.length;
  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const sd = Math.sqrt(sorted.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, n - 1));
  const iqr = (quantile(sorted, 0.75) - quantile(sorted, 0.25)) / 1.34;
  const spread = Math.min(sd, iqr) || sd || Math.abs(mean) * 0.1 || 1;
  return 0.9 * spread * n ** -0.2;
}
/** 가우스 커널 밀도(smoothing = 자동 대역폭의 %, tail = 데이터 밖으로 이어지는 길이(대역폭 배수)) */
function density(sorted: number[], smoothing: number, tail: number) {
  if (!sorted.length) return [] as { value: number; density: number }[];
  let h = (bandwidth(sorted) * Math.max(10, smoothing || 100)) / 100;
  const lo = sorted[0] - h * tail;
  const hi = sorted[sorted.length - 1] + h * tail;
  if (!(hi > lo)) return [{ value: lo, density: 1 / (h * Math.sqrt(2 * Math.PI)) }];
  const size = Math.min(2048, Math.max(256, Math.ceil(((hi - lo) / h) * 4)));
  const dx = (hi - lo) / (size - 1);
  h = Math.max(h, dx);
  const counts = new Float64Array(size);
  for (const v of sorted) {
    const at = Math.min(size - 1, Math.max(0, (v - lo) / dx));
    const below = Math.floor(at);
    counts[below] += 1 - (at - below);
    if (below + 1 < size) counts[below + 1] += at - below;
  }
  const reach = Math.ceil((4 * h) / dx);
  const kernel = Array.from({ length: reach + 1 }, (_, k) => Math.exp(-0.5 * ((k * dx) / h) ** 2));
  const sc = 1 / (sorted.length * h * Math.sqrt(2 * Math.PI));
  return Array.from({ length: size }, (_, i) => {
    let sum = 0;
    for (let j = Math.max(0, i - reach); j <= Math.min(size - 1, i + reach); j++) sum += counts[j] * kernel[Math.abs(i - j)];
    return { value: lo + i * dx, density: sum * sc };
  });
}
/** 곡선 점을 n개 안팎으로 줄여요(그림 파일이 너무 커지지 않게) */
function thin<T>(pts: T[], n: number) {
  if (pts.length <= n) return pts;
  const step = (pts.length - 1) / (n - 1);
  return Array.from({ length: n }, (_, i) => pts[Math.round(i * step)]);
}
/** 히스토그램 구간: 둥근 너비(1 · 2 · 2.5 · 5 × 10ⁿ), 개수는 스터지스 규칙 */
function bins(values: number[], binWidth: number) {
  const [lo, hi] = extent(values);
  const span = hi - lo || 1;
  let width = binWidth > 0 ? binWidth : niceStep(span / (Math.ceil(Math.log2(Math.max(values.length, 2))) + 1));
  if (span / width > 99) width = niceStep(span / 99);
  const start = clean(Math.floor(clean(lo / width)) * width);
  // 최댓값이 구간 경계에 딱 맞으면 구간을 하나 더 만들어요(QA C-04: 리커트 5점이 4점 구간에 합쳐지던 문제)
  const rawCount = clean((hi - start) / width);
  const count = Math.max(1, (Number.isInteger(rawCount) ? rawCount + 1 : Math.ceil(rawCount)) || 1);
  const counts = Array.from({ length: count }, () => 0);
  for (const v of values) counts[Math.min(count - 1, Math.max(0, Math.floor(clean((v - start) / width))))] += 1;
  return { counts, edges: Array.from({ length: count + 1 }, (_, i) => clean(start + i * width)) };
}
/** 0에서 시작하지 않아도 되는 숫자 축(a → b 픽셀) */
function fitScale(lo: number, hi: number, a: number, b: number, n = 3, int = false) {
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) [lo, hi] = [0, 1];
  if (!(hi > lo)) {
    const d = Math.abs(lo) * 0.1 || 1;
    [lo, hi] = [lo - d, hi + d];
  }
  // int: 연도처럼 정수만 뜻이 있는 축은 2.5 · 0.5 같은 눈금 대신 정수 간격
  let step = niceStep((hi - lo) / n);
  if (int && step % 1) step = Math.max(1, Math.floor(step));
  const min = clean(Math.floor(clean(lo / step)) * step);
  const max = clean(Math.ceil(clean(hi / step)) * step);
  const ticks: number[] = [];
  for (let t = min; t <= max + step / 2; t += step) ticks.push(clean(t));
  const span = max - min || 1;
  return { ticks, min, max, at: (v: number) => a + ((v - min) / span) * (b - a) };
}
const tickRoom = (o: ChartOpts, ticks: number[], text: (t: number) => string = fmt) => (o.ticks ? Math.max(40, ...ticks.map((t) => tw(text(t), o.axisSize))) + 16 : 0);

/* ───────────── 공통 그림 ───────────── */

/** 숫자 가로축 이름(겹치면 건너뛰어요) */
function NumXLabels({ ticks, at, y, o, text = fmt }: { ticks: number[]; at: (v: number) => number; y: number; o: ChartOpts; text?: (t: number) => string }) {
  if (!ticks.length) return null;
  const s = o.axisSize;
  const gap = ticks.length > 1 ? Math.abs(at(ticks[1]) - at(ticks[0])) : 9999;
  const widest = Math.max(...ticks.map((t) => tw(text(t), s)));
  const every = Math.max(1, Math.ceil((widest + 16) / Math.max(gap, 1)));
  return (
    <g>
      {ticks.map((t, i) =>
        i % every ? null : (
          <text key={i} x={f(at(t))} y={f(y)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="middle" fill={MUTED}>
            {text(t)}
          </text>
        ),
      )}
    </g>
  );
}
/** 세로 숫자 축 이름 · 가로 숫자 축 이름(축 이름 켬) */
function AxisNames({ c, y, x, left, right, bot }: { c: Ctx; y?: string; x?: string; left: number; right: number; bot: number }) {
  if (!c.o.axisTitle) return null;
  const s = c.o.axisSize;
  return (
    <g fontSize={s} fill={MUTED}>
      {y && (
        <text x={f(left)} y={f(c.area.top - 34)}>
          {fit(y, s, (right - left) * 0.6)}
        </text>
      )}
      {x && (
        <text x={f(right)} y={f(bot + 44 + s * 1.5)} textAnchor="end">
          {fit(x, s, (right - left) * 0.6)}
        </text>
      )}
    </g>
  );
}
/** 위로 은은한 빛(칸 · 조각 위에 겹쳐 그라데이션 느낌) */
function SheenDef({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stopColor="white" stopOpacity={0.24} />
      <stop offset="1" stopColor="white" stopOpacity={0} />
    </linearGradient>
  );
}
/** 가로 막대 그라데이션(왼 옅게 → 오른쪽 진하게) */
function HDefs({ colors, id }: { colors: string[]; id: (n: string) => string }) {
  return (
    <>
      {colors.map((c, i) => (
        <linearGradient key={i} id={id(`h${i}`)} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={c} stopOpacity={0.45} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      ))}
    </>
  );
}
/** 색 단계 범례: 낮은 값 · 그라데이션 알약 · 높은 값 */
export const SCALE_W = 320;
function ScaleLegend({ c, low, high, from, to, mid }: { c: Ctx; low: string; high: string; from: string; to: string; mid?: string }) {
  if (!c.scaleAt) return null;
  const { y, align, pillH } = c.scaleAt;
  const s = c.o.legendSize;
  const barW = SCALE_W - tw(low, s) - tw(high, s) - 32;
  const x0 = align === "left" ? PAD_X : align === "right" ? W - PAD_X - SCALE_W : (W - SCALE_W) / 2;
  const bx = x0 + tw(low, s) + 16;
  const bh = Math.max(10, Math.round(pillH * 0.34));
  return (
    <g>
      <defs>
        <linearGradient id={c.id("scale")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={from} />
          {mid && <stop offset="0.5" stopColor={mid} />}
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <text x={f(x0)} y={f(y + s * 0.36)} fontSize={s} fill={LABEL}>
        {low}
      </text>
      <rect x={f(bx)} y={f(y - bh / 2)} width={f(Math.max(40, barW))} height={bh} rx={bh / 2} fill={`url(#${c.id("scale")})`} />
      <text x={f(x0 + SCALE_W)} y={f(y + s * 0.36)} fontSize={s} fill={LABEL} textAnchor="end">
        {high}
      </text>
    </g>
  );
}
/** 바탕색 판 + 그라데이션 막대(기존 막대와 같은 두 겹) */
function Bar({ d, fill, bg, className, delay }: { d: string; fill: string; bg: string; className?: string; delay?: number }) {
  return (
    <g className={className} style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}>
      <path d={d} fill={bg} />
      <path d={d} fill={fill} />
    </g>
  );
}
const pill = (x: number, y: number, wd: number, h: number) => `M${f(x + h / 2)} ${f(y)} H${f(x + wd - h / 2)} A${f(h / 2)} ${f(h / 2)} 0 0 1 ${f(x + wd - h / 2)} ${f(y + h)} H${f(x + h / 2)} A${f(h / 2)} ${f(h / 2)} 0 0 1 ${f(x + h / 2)} ${f(y)} Z`;
const roundRect = (x: number, y: number, wd: number, h: number, r: number) => {
  const rr = Math.max(0, Math.min(r, wd / 2, h / 2));
  return `M${f(x + rr)} ${f(y)} H${f(x + wd - rr)} Q${f(x + wd)} ${f(y)} ${f(x + wd)} ${f(y + rr)} V${f(y + h - rr)} Q${f(x + wd)} ${f(y + h)} ${f(x + wd - rr)} ${f(y + h)} H${f(x + rr)} Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - rr)} V${f(y + rr)} Q${f(x)} ${f(y)} ${f(x + rr)} ${f(y)} Z`;
};

/* ───────────── 분포: 히스토그램 · 밀도 · 박스 · 바이올린 · 스트립 ───────────── */

function Histogram({ c }: { c: Ctx }) {
  const { o, area, bg, id, anim } = c;
  const vals = finite(c.series[0]?.values ?? []);
  if (!vals.length) return null;
  const { counts, edges } = bins(vals, o.binWidth);
  const sc = scale(0, Math.max(1, ...counts), area.top, area.bot);
  const left = area.left + tickRoom(o, sc.ticks);
  const box: Box = { ...area, left };
  const step = (box.right - left) / counts.length;
  // 구간 막대는 서로 붙어 있되 바탕색 틈만(막대 두께 옵션 없음)
  const bw = Math.max(3, step - Math.min(10, step * 0.12));
  const hi = highlightIndex(counts, o);
  const valSize = Math.max(16, Math.min(46, bw * 0.36));
  const s = o.axisSize;
  const edgeText = tickFmt(edges);
  const widest = Math.max(...edges.map((e) => tw(edgeText(e), s)));
  const every = Math.max(1, Math.ceil((widest + 12) / step));
  return (
    <g>
      <Axis sc={sc} box={box} o={o} text={fmt} />
      {counts.map((v, i) => {
        const x = left + step * i + (step - bw) / 2;
        const y0 = sc.y(0);
        const top = Math.min(sc.y(v), y0);
        const h = Math.max(Math.abs(sc.y(v) - y0), v > 0 ? 6 : 0);
        if (!h) return null;
        const strong = o.highlight === "none" || i === hi;
        const label = fmt(v);
        const vs = Math.min(valSize, (bw * 0.84) / Math.max(1, label.length * 0.58));
        const inside = h > vs * 2.1;
        const r = o.corner === "round" ? Math.min(20, bw * 0.28, h / 2) : 4;
        return (
          <g key={i}>
            <Bar d={topRound(x, top, bw, h, r)} fill={strong ? `url(#${id("g0")})` : `url(#${id("base")})`} bg={bg} className={anim("dc-bar")} delay={i * 45} />
            {o.values && vs >= 12 && (
              <text x={f(x + bw / 2)} y={f(inside ? top + h - vs * 0.78 : sc.y(v) - 16)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={inside ? (strong ? ON : MUTED) : strong ? c.base : MUTED}>
                {label}
              </text>
            )}
          </g>
        );
      })}
      {/* 가로축 이름은 구간 경계에(40 · 50 · 60 …) */}
      {edges.map((e, i) =>
        i % every ? null : (
          <text key={i} x={f(left + step * i)} y={f(box.bot + 44)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="middle" fill={MUTED}>
            {edgeText(e)}
          </text>
        ),
      )}
    </g>
  );
}

function Density({ c }: { c: Ctx }) {
  const { o, area, bg, id, anim, base } = c;
  const sorted = finite(c.series[0]?.values ?? []).sort((a, b) => a - b);
  const curve = density(sorted, o.smoothing, 3);
  if (curve.length < 2) return null;
  const lo = curve[0].value;
  const hi = curve[curve.length - 1].value;
  const L = area.left + 8;
  const R = area.right - 8;
  const px = (v: number) => L + ((v - lo) / (hi - lo || 1)) * (R - L);
  const peak = curve.reduce((m, p) => (p.density > m.density ? p : m), curve[0]);
  const sc = scale(0, peak.density, area.top + 40, area.bot);
  const pts = thin(curve, 96).map((p) => [px(p.value), sc.y(p.density)] as [number, number]);
  const d = smoothPath(pts);
  const ticksAll = fitScale(lo, hi, L, R, 5);
  const ticks = ticksAll.ticks.filter((t) => t >= lo && t <= hi);
  const at = (t: number) => px(t);
  // 꼭짓점은 곡선 점 사이 어딘가라서, 점 간격보다 작은 자리는 버리고 보여 줘요(모두 0일 때 -0.01로 보이던 것)
  const unit = Math.pow(10, Math.ceil(Math.log10((hi - lo) / Math.max(1, curve.length - 1) || 1)));
  const val = tickFmt([0, unit])(clean(Math.round(peak.value / unit) * unit) || 0);
  const pillW = Math.max(52, val.length * 12 + 24);
  const pk: [number, number] = [px(peak.value), sc.y(peak.density)];
  const last = pts[pts.length - 1];
  return (
    <g>
      <defs>
        <linearGradient id={id("dens")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={base} stopOpacity={0.46} />
          <stop offset="1" stopColor={base} stopOpacity={0.06} />
        </linearGradient>
      </defs>
      <path d={`${d} L${f(last[0])} ${f(area.bot)} L${f(pts[0][0])} ${f(area.bot)} Z`} fill={bg} />
      <path className={anim("dc-fade")} d={`${d} L${f(last[0])} ${f(area.bot)} L${f(pts[0][0])} ${f(area.bot)} Z`} fill={`url(#${id("dens")})`} />
      <path className={anim("dc-draw")} pathLength={1} d={d} fill="none" stroke={`url(#${id("stroke")})`} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={f(pk[0])} cy={f(pk[1])} r={24} fill={base} opacity={0.14} />
      <circle cx={f(pk[0])} cy={f(pk[1])} r={11} fill={base} />
      {o.values && (
        <g transform={`translate(${f(Math.max(PAD_X + pillW / 2, Math.min(pk[0], W - PAD_X - pillW / 2)))} ${f(pk[1] - 46)})`}>
          <rect x={-pillW / 2} y={-17} width={pillW} height={34} rx={17} fill={base} />
          <text x={0} y={7} fontSize={19} fontWeight={700} textAnchor="middle" fill={ON}>
            {val}
          </text>
        </g>
      )}
      <NumXLabels ticks={ticks} at={at} y={area.bot + 44} o={o} text={tickFmt(ticks)} />
    </g>
  );
}

/** 박스 · 바이올린 · 스트립이 같이 쓰는 묶음 축 */
function groupAxis(c: Ctx, extra: (values: number[][]) => number[] = (v) => v.flat()) {
  const g = groupValues(c.labels, c.series[0]?.values ?? []);
  const [lo, hi] = extent(extra(g.values));
  const ys = fitScale(lo, hi, c.area.bot, c.area.top + 36, 3);
  const sc = { ticks: ys.ticks, y: ys.at };
  const yText = tickFmt(ys.ticks);
  const left = c.area.left + tickRoom(c.o, ys.ticks, yText);
  const box: Box = { ...c.area, left };
  const step = (box.right - left) / Math.max(1, g.names.length);
  return { g, sc, box, step, yText, cx: (i: number) => left + step * i + step / 2 };
}

function BoxPlot({ c }: { c: Ctx }) {
  const { o, bg, id, anim, base } = c;
  const { g, sc, box, step, cx, yText } = groupAxis(c);
  const bw = Math.max(10, Math.min(148, step * (o.barWidth / 100) * 0.7));
  const vs = Math.max(16, Math.min(28, bw * 0.24));
  return (
    <g>
      <Axis sc={sc} box={box} o={o} text={yText} />
      <XLabels labels={g.names} box={box} o={o} line={false} strongIdx={-1} />
      {g.values.map((vals, i) => {
        const s = boxStats(vals);
        const x = cx(i);
        const top = sc.y(s.q3);
        const h = Math.max(6, sc.y(s.q1) - top);
        const r = o.corner === "round" ? Math.min(20, bw * 0.28, h / 2) : 4;
        const cap = Math.min(28, bw * 0.3);
        return (
          <g key={i}>
            <g stroke={STRONG} strokeWidth={3} strokeLinecap="round">
              <line x1={f(x)} x2={f(x)} y1={f(sc.y(s.high))} y2={f(top)} />
              <line x1={f(x)} x2={f(x)} y1={f(top + h)} y2={f(sc.y(s.low))} />
              <line x1={f(x - cap / 2)} x2={f(x + cap / 2)} y1={f(sc.y(s.high))} y2={f(sc.y(s.high))} />
              <line x1={f(x - cap / 2)} x2={f(x + cap / 2)} y1={f(sc.y(s.low))} y2={f(sc.y(s.low))} />
            </g>
            <Bar d={roundRect(x - bw / 2, top, bw, h, r)} fill={`url(#${id("g0")})`} bg={bg} className={anim("dc-bar")} delay={i * 60} />
            <line x1={f(x - bw / 2 + Math.min(14, bw * 0.12))} x2={f(x + bw / 2 - Math.min(14, bw * 0.12))} y1={f(sc.y(s.median))} y2={f(sc.y(s.median))} stroke={ON} strokeWidth={4} strokeLinecap="round" />
            {uniqueDots(s.outliers.map((v) => ({ x, y: sc.y(v) }))).map((d, k) => (
              <circle key={k} cx={f(d.x)} cy={f(d.y)} r={7} fill={`url(#${id("s0")})`} stroke={bg} strokeWidth={2} />
            ))}
            {o.values && tw(fmt(s.median), vs) + 8 <= step && (
              <text x={f(x)} y={f(sc.y(Math.max(s.high, ...s.outliers)) - 18)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={base}>
                {fmt(s.median)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Violin({ c }: { c: Ctx }) {
  const { o, bg, id, anim, base } = c;
  const g0 = groupValues(c.labels, c.series[0]?.values ?? []);
  const curves = g0.values.map((v) => density(v, o.smoothing, 2));
  const { g, sc, box, step, cx, yText } = groupAxis(c, () => curves.flatMap((cv) => (cv.length ? [cv[0].value, cv[cv.length - 1].value] : [])));
  const half = Math.max(8, Math.min(step * (o.barWidth / 100) * 0.92, 240) / 2);
  const inner = Math.max(8, Math.min(16, half * 0.16));
  const vs = Math.max(16, Math.min(28, half * 0.34));
  return (
    <g>
      <Axis sc={sc} box={box} o={o} text={yText} />
      <XLabels labels={g.names} box={box} o={o} line={false} strongIdx={-1} />
      {g.values.map((vals, i) => {
        const x = cx(i);
        const cv = thin(curves[i], 72);
        if (cv.length < 2) return null;
        const peak = cv.reduce((m, p) => Math.max(m, p.density), 0) || 1;
        const right = cv.map((p) => [x + (p.density / peak) * half, sc.y(p.value)] as [number, number]);
        const left = cv.map((p) => [x - (p.density / peak) * half, sc.y(p.value)] as [number, number]).reverse();
        const d = `${smoothPath(right)} L${smoothPath(left).slice(1)} Z`;
        const q1 = quantile(vals, 0.25);
        const med = quantile(vals, 0.5);
        const q3 = quantile(vals, 0.75);
        return (
          <g key={i}>
            <Bar d={d} fill={`url(#${id("g0")})`} bg={bg} className={anim("dc-pop")} delay={i * 70} />
            <rect x={f(x - inner / 2)} y={f(sc.y(q3))} width={f(inner)} height={f(Math.max(4, sc.y(q1) - sc.y(q3)))} rx={inner / 2} fill={ON} opacity={0.92} />
            <circle cx={f(x)} cy={f(sc.y(med))} r={inner * 0.62} fill={base} />
            {o.values && tw(fmt(med), vs) + 8 <= step && (
              <text x={f(x)} y={f(sc.y(cv[cv.length - 1].value) - 18)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={base}>
                {fmt(med)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Strip({ c }: { c: Ctx }) {
  const { o, id, anim, bg } = c;
  const { g, sc, box, step, cx, yText } = groupAxis(c);
  const total = g.values.reduce((n, v) => n + v.length, 0);
  const r = total <= 60 ? 9 : total <= 200 ? 7 : total <= 600 ? 5 : 4;
  const jitter = Math.min(step * 0.3, 72);
  // 황금비로 옆으로 흩어요(흩어져 보이지만 그릴 때마다 같은 자리)
  const dots = uniqueDots(g.values.flatMap((vals, i) => vals.map((v, k) => ({ x: cx(i) + (((k * 0.618034) % 1) * 2 - 1) * jitter, y: sc.y(v), i }))));
  return (
    <g>
      <Axis sc={sc} box={box} o={o} text={yText} />
      <XLabels labels={g.names} box={box} o={o} line={false} strongIdx={-1} />
      <g className={anim("dc-fade")}>
        {dots.map((d, k) => (
          <circle key={k} cx={f(d.x)} cy={f(d.y)} r={r} fill={`url(#${id("s0")})`} stroke={bg} strokeWidth={1.5} />
        ))}
      </g>
    </g>
  );
}

/* ───────────── 관계: 산점도 · 버블 · 히트맵 · 상관 행렬 ───────────── */

/** 연도 열(2015 · 2024처럼 정수, 이름에 연도 · 년 · year)은 눈금에 쉼표를 넣지 않아요(2,015 X) */
const yearLike = (vs: number[], name = "") => vs.length > 0 && vs.every((v) => Number.isInteger(v) && v >= 1800 && v <= 2200) && (/연도|년|year/i.test(name) || vs.every((v) => v >= 1900 && v <= 2100));
const plain = (t: number) => String(clean(t));
/** 눈금 숫자: 간격에 맞는 자릿수까지 써요(QA: 0.025 간격이 0.03으로, 0.001 간격이 모두 0으로 보였어요). 두 자리로 충분하면 fmt 그대로 */
const tickFmt = (ticks: number[]) => {
  const st = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 0;
  let d = 0;
  while (d < 8 && st > 0 && Math.abs(st * 10 ** d - Math.round(st * 10 ** d)) > 1e-6) d++;
  if (d <= 2) return fmt;
  return (t: number) => (Math.abs(t) < 10 ** -(d + 1) ? 0 : t).toLocaleString("ko-KR", { maximumFractionDigits: d });
};
function padded(values: number[], pad: number): [number, number] {
  const [lo, hi] = extent(values);
  const room = (hi - lo) * pad;
  return [lo >= 0 ? Math.max(0, lo - room) : lo - room, hi + room];
}

function XY({ c, bubble }: { c: Ctx; bubble: boolean }) {
  const { o, area, id, anim, bg, base } = c;
  const ys = c.series[0]?.values ?? [];
  const xs = c.x ?? [];
  const n = Math.min(ys.length, xs.length);
  const pts = Array.from({ length: n }, (_, i) => ({ x: xs[i], y: ys[i], s: c.sizes?.[i] ?? 0, label: c.labels[i] ?? "" })).filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const MAXR = 60;
  const named = o.axisTitle;
  const bot = area.bot - (named ? 30 : 0);
  const top = area.top + (bubble ? MAXR * 0.5 : 12);
  const yr = pts.length ? padded(pts.map((p) => p.y), bubble ? 0.1 : 0.05) : [0, 1];
  const xr = pts.length ? padded(pts.map((p) => p.x), bubble ? 0.1 : 0.05) : [0, 1];
  const yYear = yearLike(pts.map((p) => p.y), c.series[0]?.name ?? c.valueName);
  const xYear = yearLike(pts.map((p) => p.x), c.xName);
  const ysc = fitScale(yr[0], yr[1], bot, top, 3, yYear);
  const yText = yYear ? plain : tickFmt(ysc.ticks);
  const left = area.left + tickRoom(o, ysc.ticks, yText);
  const right = area.right - (bubble ? MAXR * 0.4 : 12);
  const xsc = fitScale(xr[0], xr[1], left + 8, right, 4, xYear);
  const box: Box = { left, right, top, bot };
  const largest = Math.max(0, ...pts.map((p) => p.s));
  const dots = pts
    .map((p) => ({ ...p, cx: xsc.at(p.x), cy: ysc.at(p.y), r: bubble ? (p.s > 0 && largest > 0 ? Math.sqrt(p.s / largest) * MAXR : 0) : 10 }))
    .filter((p) => p.r > 0)
    .sort((a, b) => b.r - a.r);
  const ls = o.axisSize * 0.9;
  // 12/04 다듬기 — 버블: 광택 구슬처럼 보이던 진한 그라데이션 · 바탕색 테두리 대신 옅은 면 + 같은 색 선(겹친 곳이 비쳐 보여요)
  // 이름: 버블 안에 들어가면 안에, 아니면 오른쪽(넘치면 왼쪽) — 먼저 놓인 이름과 겹치면 쓰지 않아요
  const placed: Box[] = [];
  const hit = (b: Box) => placed.some((p) => b.left < p.right && b.right > p.left && b.top < p.bot && b.bot > p.top);
  const labels =
    o.pointLabels && dots.length <= 100
      ? dots.flatMap((p) => {
          const text = fit(p.label, ls, 160);
          if (!text) return [];
          const tW = tw(text, ls);
          const inside = bubble && p.r * 2 - 16 > tW && p.r > ls * 1.1;
          const cand: { x: number; anchor: "middle" | "start" | "end" }[] = inside
            ? [{ x: p.cx, anchor: "middle" }]
            : [
                { x: p.cx + p.r + 8, anchor: "start" },
                { x: p.cx - p.r - 8, anchor: "end" },
              ];
          for (const k of cand) {
            const left = k.anchor === "middle" ? k.x - tW / 2 : k.anchor === "start" ? k.x : k.x - tW;
            const b: Box = { left: left - 2, right: left + tW + 2, top: p.cy - ls * 0.62, bot: p.cy + ls * 0.62 };
            if (b.left < PAD_X / 2 || b.right > W - PAD_X / 2 || hit(b)) continue;
            placed.push(b);
            return [{ ...k, y: p.cy + ls * 0.36, text, inside }];
          }
          return [];
        })
      : [];
  return (
    <g>
      <defs>
        <linearGradient id={id("bub")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={base} stopOpacity={0.18} />
          <stop offset="1" stopColor={base} stopOpacity={0.4} />
        </linearGradient>
      </defs>
      <Axis sc={{ ticks: ysc.ticks, y: ysc.at }} box={box} o={o} text={yText} />
      <NumXLabels ticks={xsc.ticks} at={xsc.at} y={bot + 44} o={o} text={xYear ? plain : tickFmt(xsc.ticks)} />
      <AxisNames c={c} y={c.series[0]?.name ?? c.valueName} x={c.xName} left={left} right={right} bot={bot} />
      <g className={anim("dc-pop")}>
        {bubble
          ? dots.map((p, i) => <circle key={i} cx={f(p.cx)} cy={f(p.cy)} r={f(p.r)} fill={`url(#${id("bub")})`} stroke={base} strokeWidth={2} />)
          : uniqueDots(dots.map((d) => ({ ...d, x: d.cx, y: d.cy }))).map((p, i) => <circle key={i} cx={f(p.cx)} cy={f(p.cy)} r={f(p.r)} fill={`url(#${id("s0")})`} stroke={bg} strokeWidth={2} />)}
      </g>
      {labels.map((l, i) => (
        <text key={`t${i}`} x={f(l.x)} y={f(l.y)} fontSize={ls} fontWeight={l.inside ? 700 : 400} textAnchor={l.anchor} fill={l.inside ? INK : LABEL}>
          {l.text}
        </text>
      ))}
    </g>
  );
}

/** 칸 그리드(히트맵 · 상관 행렬) */
function Cells({
  c,
  rows,
  cols,
  cell,
  x0,
  cw,
  ch,
  top,
}: {
  c: Ctx;
  rows: string[];
  cols: string[];
  cell: (r: number, k: number) => { fill: string; text: string; dark: boolean } | null;
  x0: number;
  cw: number;
  ch: number;
  top: number;
}) {
  const { o, bg, id, anim } = c;
  const s = o.axisSize;
  const gap = Math.max(2, Math.min(8, cw * 0.08, ch * 0.12));
  const rr = o.corner === "round" ? Math.min(14, (cw - gap) * 0.22, (ch - gap) * 0.3) : 4;
  const rowEvery = Math.max(1, Math.ceil((s * 1.3) / ch));
  const colW = Math.max(...cols.map((l) => tw(l, s)), 1);
  const colEvery = Math.max(1, Math.ceil((colW + 12) / cw));
  return (
    <g>
      <defs>
        <SheenDef id={id("sheen")} />
      </defs>
      <g className={anim("dc-fade")}>
        {rows.map((_, r) =>
          cols.map((__, k) => {
            const v = cell(r, k);
            if (!v) return null;
            const x = x0 + k * cw + gap / 2;
            const y = top + r * ch + gap / 2;
            const d = roundRect(x, y, cw - gap, ch - gap, rr);
            const ts = Math.min(s, (ch - gap) * 0.42, ((cw - gap) * 0.86) / Math.max(1, v.text.length * 0.58));
            return (
              <g key={`${r}-${k}`}>
                <path d={d} fill={bg} />
                <path d={d} fill={v.fill} />
                <path d={d} fill={`url(#${id("sheen")})`} />
                {o.values && ts >= 11 && (
                  <text x={f(x + (cw - gap) / 2)} y={f(y + (ch - gap) / 2 + ts * 0.36)} fontSize={ts} fontWeight={700} textAnchor="middle" fill={v.dark ? ON : INK}>
                    {v.text}
                  </text>
                )}
              </g>
            );
          }),
        )}
      </g>
      {rows.map((l, r) =>
        r % rowEvery ? null : (
          <text key={`r${r}`} x={f(x0 - 16)} y={f(top + r * ch + ch / 2 + s * 0.36)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="end" fill={MUTED}>
            {fit(l, s, 160)}
          </text>
        ),
      )}
      {cols.map((l, k) =>
        k % colEvery ? null : (
          <text key={`c${k}`} x={f(x0 + k * cw + cw / 2)} y={f(top + rows.length * ch + 44 - 6)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="middle" fill={MUTED}>
            {fit(l, s, cw * colEvery - 8)}
          </text>
        ),
      )}
    </g>
  );
}

function Heatmap({ c }: { c: Ctx }) {
  const { area, base, bg } = c;
  const rows = c.labels;
  const cols = c.series.map((s) => s.name);
  const all = finite(c.series.flatMap((s) => s.values));
  const [lo, hi] = extent(all);
  // QA C-11: 열마다 크기가 10배 넘게 다르면(단위가 다른 열) 열마다 색 척도를 따로 써요
  const mags = c.series.map((s) => finite(s.values).reduce((m, v) => Math.max(m, Math.abs(v)), 0)).filter((m) => m > 0);
  const perCol = mags.length > 1 && Math.max(...mags) / Math.min(...mags) > 10;
  const ext = c.series.map((s) => extent(finite(s.values)));
  const level = (v: number, k: number) => {
    const [a, b] = perCol ? ext[k] : [lo, hi];
    return b > a ? (v - a) / (b - a) : 1;
  };
  const rowW = Math.min(160, Math.max(0, ...rows.map((l) => tw(l, c.o.axisSize)))) + 20;
  const x0 = area.left + rowW;
  const cw = (area.right - x0) / Math.max(1, cols.length);
  const ch = (area.bot - 6 - area.top) / Math.max(1, rows.length);
  return (
    <g>
      <ScaleLegend c={c} low={perCol ? "열별 낮음" : fmt(lo)} high={perCol ? "열별 높음" : fmt(hi)} from={mix(base, 90, bg)} to={base} />
      <Cells
        c={c}
        rows={rows}
        cols={cols}
        x0={x0}
        cw={cw}
        ch={ch}
        top={area.top}
        cell={(r, k) => {
          const v = c.series[k]?.values[r];
          if (!Number.isFinite(v)) return null;
          const t = level(v, k);
          return { fill: mix(base, 90 * (1 - t), bg), text: fmt(v), dark: t > 0.55 };
        }}
      />
    </g>
  );
}

/** 피어슨 상관계수(한쪽이 변하지 않으면 null) */
function correlation(a: number[], b: number[]) {
  const pairs = a.map((v, i) => [v, b[i]]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  const n = pairs.length;
  if (n < 2) return null;
  const ma = pairs.reduce((s, p) => s + p[0], 0) / n;
  const mb = pairs.reduce((s, p) => s + p[1], 0) / n;
  let cov = 0;
  let va = 0;
  let vb = 0;
  for (const [x, y] of pairs) {
    cov += (x - ma) * (y - mb);
    va += (x - ma) ** 2;
    vb += (y - mb) ** 2;
  }
  if (!va || !vb) return null;
  return Math.max(-1, Math.min(1, cov / Math.sqrt(va * vb)));
}

function Corr({ c }: { c: Ctx }) {
  const { o, area, base, bg } = c;
  const names = c.series.map((s) => s.name);
  const n = names.length;
  // 음수는 두 번째 색(주황, 고른 색이 주황이면 보라)
  const neg = toned(!o.custom && ((o.color - 1) % 8) + 1 === 7 ? chartVar(1) : chartVar(7), o.tone);
  const rowW = Math.min(160, Math.max(0, ...names.map((l) => tw(l, o.axisSize)))) + 20;
  const side = Math.max(24, Math.min((area.right - area.left - rowW) / Math.max(1, n), (area.bot - 6 - area.top) / Math.max(1, n), 160));
  const x0 = area.left + rowW + (area.right - area.left - rowW - side * n) / 2;
  const top = area.top + (area.bot - 6 - area.top - side * n) / 2;
  return (
    <g>
      <ScaleLegend c={c} low="−1" high="1" from={neg} mid={mix(base, 92, bg)} to={base} />
      <Cells
        c={c}
        rows={names}
        cols={names}
        x0={x0}
        cw={side}
        ch={side}
        top={top}
        cell={(i, j) => {
          const r = i === j ? 1 : correlation(c.series[i].values, c.series[j].values);
          if (r === null) return { fill: "var(--color-grey-100)", text: "–", dark: false };
          const a = Math.abs(r);
          return { fill: mix(r >= 0 ? base : neg, 92 * (1 - a), bg), text: r.toFixed(2), dark: a > 0.55 };
        }}
      />
    </g>
  );
}

/* ───────────── 기타: 레이더 · 간트 · 생키 · 레이스 · 지도 ───────────── */

/*
 * 레이더(12/04 다듬기): 겹친 반투명 면 두 장이 탁해 보이던 것을 정리
 *  - 첫 계열만 면(위 진하게 → 아래 옅게) + 굵은 선, 나머지 계열은 선 위주(아주 옅은 면) — 막대 차트처럼 하나가 주인공
 *  - 첫 계열 꼭짓점은 작은 점, 계열이 하나면 가장 큰 값(항목 강조)을 선 차트 끝점과 같은 큰 점 + 옅은 둘레로
 *  - 계열이 하나면 축 이름 옆에 값을 굵게(막대 값처럼), 눈금 숫자는 면 위에 그려 가려지지 않게
 */
function RadarChart({ c }: { c: Ctx }) {
  const { o, area, id, anim, colors, base } = c;
  const n = c.labels.length;
  if (n < 1) return null;
  const s = o.axisSize;
  const cx = (area.left + area.right) / 2;
  const cy = (area.top + area.bot) / 2;
  const R = Math.max(60, Math.min((area.bot - area.top) / 2 - 10, (area.right - area.left) / 2 - 150, 230));
  let hi = 0;
  for (const se of c.series) for (const v of se.values) if (Number.isFinite(v)) hi = Math.max(hi, v);
  const step = hi > 0 ? niceStep(hi / 4) : 1;
  const rings = Math.max(1, Math.ceil(Math.round((hi / step) * 1e6) / 1e6));
  const topV = rings * step;
  const ang = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const at = (i: number, r: number): [number, number] => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const poly = (r: (i: number) => number) => `M${Array.from({ length: n }, (_, i) => at(i, r(i)).map(f).join(" ")).join(" L")} Z`;
  const radius = (k: number) => (i: number) => (R * Math.min(Math.max(c.series[k]?.values[i] || 0, 0), topV)) / topV;
  const one = c.series.length === 1;
  const main = c.series[0]?.values.slice(0, n) ?? [];
  const hiAt = one ? highlightIndex(main.map((v) => (Number.isFinite(v) ? v : 0)), o) : -1;
  const hiIdx = hiAt >= 0 && main[hiAt] > 0 ? hiAt : -1;
  const col = (k: number) => colors[k] ?? base;
  const order = c.series.map((_, k) => k).reverse(); // 첫 계열이 맨 위
  const shownLabel: boolean[] = Array(n).fill(false);
  {
    const placed: Box[] = [];
    const first = hiIdx >= 0 ? [hiIdx, ...Array.from({ length: n }, (_, i) => i).filter((i) => i !== hiIdx)] : Array.from({ length: n }, (_, i) => i);
    for (const i of first) {
      const [x, y] = at(i, R + 28);
      const cos = Math.cos(ang(i));
      const sin = Math.sin(ang(i));
      const v = one && o.values && Number.isFinite(main[i]) ? fmt(main[i]) : "";
      const wd = tw(fit(c.labels[i] ?? "", s, 150), s) + (v ? 8 + tw(v, s) : 0);
      const left = cos > 0.3 ? x : cos < -0.3 ? x - wd : x - wd / 2;
      const base = y + (sin > 0.3 ? s * 0.8 : sin < -0.3 ? -2 : s * 0.36);
      const b: Box = { left: left - 4, right: left + wd + 4, top: base - s * 0.86, bot: base + s * 0.24 };
      if (placed.some((p) => b.left < p.right && b.right > p.left && b.top < p.bot && b.bot > p.top)) continue;
      placed.push(b);
      shownLabel[i] = true;
    }
  }
  return (
    <g>
      <defs>
        {c.series.map((_, k) => (
          <linearGradient key={k} id={id(`rd${k}`)} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={f(cy - R)} y2={f(cy + R)}>
            <stop offset="0" stopColor={col(k)} stopOpacity={k === 0 ? 0.4 : 0.12} />
            <stop offset="1" stopColor={col(k)} stopOpacity={k === 0 ? 0.1 : 0.04} />
          </linearGradient>
        ))}
      </defs>
      {/* 판: 안쪽 고리 · 축은 격자선과 같은 옅은 선, 바깥 고리만 한 단계 진하게 */}
      <g fill="none" strokeLinejoin="round" strokeWidth={2}>
        {c.labels.map((_, i) => {
          const p = at(i, R);
          return <line key={i} x1={f(cx)} y1={f(cy)} x2={f(p[0])} y2={f(p[1])} stroke="var(--color-grey-100)" />;
        })}
        {Array.from({ length: rings }, (_, k) => (
          <path key={k} d={poly(() => (R * (k + 1)) / rings)} stroke={k === rings - 1 ? "var(--color-grey-200)" : "var(--color-grey-100)"} />
        ))}
      </g>
      {order.map((k) => {
        const d = poly(radius(k));
        return (
          <g key={k} className={anim("dc-pop")} style={{ animationDelay: `${(c.series.length - 1 - k) * 90}ms`, transformOrigin: `${f(cx)}px ${f(cy)}px` }}>
            <path d={d} fill={`url(#${id(`rd${k}`)})`} stroke={col(k)} strokeWidth={k === 0 ? 5 : 4} strokeLinejoin="round" strokeOpacity={k === 0 ? 1 : 0.9} />
            {(k === 0 || o.points) &&
              main.map((_, i) => {
                const p = at(i, radius(k)(i));
                if (k === 0 && i === hiIdx) return null;
                return o.points ? <circle key={i} cx={f(p[0])} cy={f(p[1])} r={7} fill="var(--color-bg-primary)" stroke={col(k)} strokeWidth={4} /> : <circle key={i} cx={f(p[0])} cy={f(p[1])} r={6} fill={col(k)} />;
              })}
            {k === 0 &&
              hiIdx >= 0 &&
              (() => {
                const p = at(hiIdx, radius(0)(hiIdx));
                return (
                  <g>
                    <circle cx={f(p[0])} cy={f(p[1])} r={22} fill={col(0)} opacity={0.14} />
                    <circle cx={f(p[0])} cy={f(p[1])} r={10} fill={col(0)} />
                  </g>
                );
              })()}
          </g>
        );
      })}
      {o.ticks &&
        Array.from({ length: rings }, (_, k) => (
          <text key={k} x={f(cx + 10)} y={f(cy - (R * (k + 1)) / rings + s * 0.3)} fontSize={s * 0.78} fill={MUTED} stroke={c.bg} strokeWidth={4} strokeLinejoin="round" paintOrder="stroke">
            {fmt((k + 1) * step)}
          </text>
        ))}
      {c.labels.map((l, i) => {
        const [x, y] = at(i, R + 28);
        const cos = Math.cos(ang(i));
        const sin = Math.sin(ang(i));
        const v = one && o.values && Number.isFinite(main[i]) ? fmt(main[i]) : "";
        // 축이 많으면 이름이 서로 겹쳐요 — 먼저 놓인 이름(강조한 축 먼저)과 겹치는 이름은 쓰지 않아요
        if (!shownLabel[i]) return null;
        return (
          <text key={i} x={f(x)} y={f(y + (sin > 0.3 ? s * 0.8 : sin < -0.3 ? -2 : s * 0.36))} fontSize={s} textAnchor={cos > 0.3 ? "start" : cos < -0.3 ? "end" : "middle"}>
            <tspan fontWeight={o.axisBold ? 700 : 400} fill={LABEL}>
              {fit(l, s, 150)}
            </tspan>
            {v && (
              <tspan dx={8} fontWeight={700} fill={i === hiIdx ? col(0) : INK}>
                {v}
              </tspan>
            )}
          </text>
        );
      })}
    </g>
  );
}

/** 달력 눈금: 촘촘한 것부터 9개 이하가 되는 첫 간격 */
const STEPS: { unit: "day" | "month" | "year"; n: number }[] = [
  { unit: "day", n: 1 },
  { unit: "day", n: 2 },
  { unit: "day", n: 7 },
  { unit: "day", n: 14 },
  { unit: "month", n: 1 },
  { unit: "month", n: 2 },
  { unit: "month", n: 3 },
  { unit: "month", n: 6 },
  { unit: "year", n: 1 },
  { unit: "year", n: 2 },
  { unit: "year", n: 5 },
  { unit: "year", n: 10 },
  { unit: "year", n: 20 },
  { unit: "year", n: 50 },
];
function ticksFor(lo: number, hi: number, { unit, n }: (typeof STEPS)[number]) {
  const out: { at: number; label: string }[] = [];
  if (unit === "day") {
    for (let t = lo; t <= hi; t += n * DAY_MS) {
      const d = new Date(t);
      out.push({ at: t, label: `${d.getUTCMonth() + 1}/${d.getUTCDate()}` });
    }
    return out;
  }
  const first = new Date(lo);
  let year = first.getUTCFullYear();
  let month = unit === "month" ? first.getUTCMonth() + (first.getUTCDate() > 1 ? 1 : 0) : first.getUTCDate() > 1 || first.getUTCMonth() > 0 ? 12 : 0;
  if (unit === "year") {
    year += month === 12 ? 1 : 0;
    month = 0;
    year = Math.ceil(year / n) * n;
  }
  for (let guard = 0; guard < 1000; guard++) {
    const t = Date.UTC(year, month, 1);
    if (t > hi) break;
    if (t >= lo) out.push({ at: t, label: unit === "year" ? String(year) : `${year}.${month + 1}` });
    if (unit === "year") year += n;
    else {
      month += n;
      year += Math.floor(month / 12);
      month %= 12;
    }
  }
  return out;
}
function timeTicks(lo: number, hi: number, max: number) {
  let last: { at: number; label: string }[] = [];
  for (const st of STEPS) {
    last = ticksFor(lo, hi, st);
    if (last.length <= max) return last;
  }
  return last;
}

function Gantt({ c }: { c: Ctx }) {
  const { o, area, id, anim, bg, colors } = c;
  const starts = c.starts ?? [];
  const ends = c.ends ?? [];
  const tasks = c.labels
    .map((label, i) => ({ label, from: Math.min(starts[i], ends[i]), to: Math.max(starts[i], ends[i]) + DAY_MS }))
    .filter((t) => Number.isFinite(t.from) && Number.isFinite(t.to));
  const n = tasks.length;
  if (!n) return null;
  let lo = Infinity;
  let hi = -Infinity;
  for (const t of tasks) [lo, hi] = [Math.min(lo, t.from), Math.max(hi, t.to)];
  const s = o.axisSize;
  const nameW = Math.min(200, Math.max(0, ...tasks.map((t) => tw(t.label, s)))) + 24;
  const L = area.left + nameW;
  const R = area.right - 8;
  const px = (t: number) => L + ((t - lo) / (hi - lo || 1)) * (R - L);
  const ticks = timeTicks(lo, hi, Math.max(3, Math.floor((R - L) / (s * 4.6))));
  const rowH = (area.bot - area.top) / n;
  const barH = Math.max(6, Math.min(52, rowH * (o.barWidth / 100) * 0.78));
  const rowEvery = Math.max(1, Math.ceil((s * 1.3) / rowH));
  const vs = Math.max(14, Math.min(22, barH * 0.44));
  return (
    <g>
      <HDefs colors={colors.slice(0, 1)} id={id} />
      {o.grid && ticks.map((t) => <line key={`g${t.at}`} x1={f(px(t.at))} x2={f(px(t.at))} y1={f(area.top)} y2={f(area.bot)} stroke="var(--color-grey-100)" strokeWidth={2} strokeLinecap="round" />)}
      {ticks.map((t) => (
        <text key={t.at} x={f(px(t.at))} y={f(area.bot + 44)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="middle" fill={MUTED}>
          {t.label}
        </text>
      ))}
      {tasks.map((t, i) => {
        const y = area.top + i * rowH + (rowH - barH) / 2;
        const x = px(t.from);
        const wd = Math.max(barH, px(t.to) - x);
        const days = Math.round((t.to - t.from) / DAY_MS);
        const label = `${days.toLocaleString("ko-KR")}${w.day}`;
        const fits = tw(label, vs) + 28 < wd;
        const d = o.corner === "round" ? pill(x, y, wd, barH) : roundRect(x, y, wd, barH, 6);
        return (
          <g key={i}>
            {i % rowEvery === 0 && (
              <text x={f(L - 24)} y={f(y + barH / 2 + s * 0.36)} fontSize={s} fontWeight={o.axisBold ? 700 : 400} textAnchor="end" fill={MUTED}>
                {fit(t.label, s, 200)}
              </text>
            )}
            <g className={anim("dc-grow-x")} style={{ animationDelay: `${i * 60}ms` }}>
              <Bar d={d} fill={`url(#${id("h0")})`} bg={bg} />
            </g>
            {o.values && (
              <text x={f(fits ? x + wd - 16 : x + wd + 12)} y={f(y + barH / 2 + vs * 0.36)} fontSize={vs} fontWeight={700} textAnchor={fits ? "end" : "start"} fill={fits ? ON : LABEL}>
                {label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

type SNode = { name: string; col: number; y: number; h: number; value: number; inL: number[]; outL: number[]; pass?: boolean };
type SLink = { from: number; to: number; value: number; sy: number; ty: number };
/**
 * 생키 배치(팀 서비스와 같은 열 · 고리 규칙): 열 · 세로 자리 · 띠. 되돌아가는 흐름(고리)과 제자리 흐름은 빼요.
 * 12/04 다듬기: 두 칸 이상 건너는 흐름은 사이 칸마다 보이지 않는 마디(pass)를 넣어 자리를 함께 잡아요 —
 * 가운데 마디 위를 겹쳐 지나가며 혹처럼 보이던 것을 없애요. 흐름 하나 = chain(이어진 조각들)
 */
function sankeyPrep(labels: string[], targets: string[], values: number[]) {
  const merged = new Map<string, number>();
  labels.forEach((label, i) => {
    const from = (label ?? "").trim();
    const to = (targets[i] ?? "").trim();
    const v = values[i];
    if (!from || !to || from === to || !(v > 0)) return;
    merged.set(`${from}\u0000${to}`, (merged.get(`${from}\u0000${to}`) ?? 0) + v);
  });
  const names: string[] = [];
  const index = new Map<string, number>();
  const idOf = (name: string) => {
    if (!index.has(name)) {
      index.set(name, names.length);
      names.push(name);
    }
    return index.get(name)!;
  };
  const all = [...merged].map(([key, value]) => {
    const [from, to] = key.split("\u0000");
    return { from: idOf(from), to: idOf(to), value };
  });
  const out: number[][] = names.map(() => []);
  all.forEach((l, k) => out[l.from].push(k));
  const state = names.map(() => 0);
  const loop = new Set<number>();
  const finished: number[] = [];
  const visit = (u: number) => {
    state[u] = 1;
    for (const k of out[u]) {
      const v = all[k].to;
      if (state[v] === 1) loop.add(k);
      else if (state[v] === 0) visit(v);
    }
    state[u] = 2;
    finished.push(u);
  };
  names.forEach((_, u) => state[u] === 0 && visit(u));
  return { names, all, loop, finished };
}

/** QA C-10: 그릴 수 없어 뺀 흐름(제자리 · 0 이하 · 되돌아가는 흐름) 목록 */
export function sankeyDropped(labels: string[], targets: string[], values: number[]) {
  const { names, all, loop } = sankeyPrep(labels, targets, values);
  const out: { from: string; to: string; value: number }[] = [];
  labels.forEach((label, i) => {
    const from = (label ?? "").trim();
    const to = (targets[i] ?? "").trim();
    const v = values[i];
    if (from && to && (from === to || (Number.isFinite(v) && v !== 0 && !(v > 0)))) out.push({ from, to, value: v });
  });
  for (const k of loop) out.push({ from: names[all[k].from], to: names[all[k].to], value: all[k].value });
  return out;
}

function sankeyLayout(labels: string[], targets: string[], values: number[], plotH: number, GAP: number) {
  const { names, all, loop, finished } = sankeyPrep(labels, targets, values);
  const kept = all.filter((_, k) => !loop.has(k));
  const nodes: SNode[] = names.map((name) => ({ name, col: 0, y: 0, h: 0, value: 0, inL: [], outL: [] }));
  const outs: number[][] = names.map(() => []);
  kept.forEach((l, k) => outs[l.from].push(k));
  for (const u of [...finished].reverse()) for (const k of outs[u]) nodes[kept[k].to].col = Math.max(nodes[kept[k].to].col, nodes[u].col + 1);
  const last = Math.max(0, ...nodes.map((nd) => nd.col));
  for (const [u, nd] of nodes.entries()) if (!outs[u].length) nd.col = last;
  // 조각으로 나누기(사이 칸마다 보이지 않는 마디)
  const links: SLink[] = [];
  const chains: number[][] = kept.map((l) => {
    const chain: number[] = [];
    let prev = l.from;
    for (let col = nodes[l.from].col + 1; col < nodes[l.to].col; col++) {
      nodes.push({ name: "", col, y: 0, h: 0, value: 0, inL: [], outL: [], pass: true });
      chain.push(links.length);
      links.push({ from: prev, to: nodes.length - 1, value: l.value, sy: 0, ty: 0 });
      prev = nodes.length - 1;
    }
    chain.push(links.length);
    links.push({ from: prev, to: l.to, value: l.value, sy: 0, ty: 0 });
    return chain;
  });
  links.forEach((l, k) => {
    nodes[l.from].outL.push(k);
    nodes[l.to].inL.push(k);
  });
  for (const nd of nodes)
    nd.value = Math.max(
      nd.inL.reduce((s, k) => s + links[k].value, 0),
      nd.outL.reduce((s, k) => s + links[k].value, 0),
    );
  const columns: number[][] = Array.from({ length: last + 1 }, () => []);
  nodes.forEach((nd, u) => columns[nd.col].push(u));
  const filled = columns.filter((col) => col.length);
  const sc = filled.length ? Math.min(...filled.map((col) => (plotH - (col.length - 1) * GAP) / (col.reduce((s, u) => s + nodes[u].value, 0) || 1))) : 1;
  for (const nd of nodes) nd.h = nd.value * sc;
  const place = (col: number[]) => {
    const total = col.reduce((s, u) => s + nodes[u].h, 0) + (col.length - 1) * GAP;
    let y = (plotH - total) / 2;
    for (const u of col) {
      nodes[u].y = y;
      y += nodes[u].h + GAP;
    }
  };
  columns.forEach(place);
  const centre = (u: number) => nodes[u].y + nodes[u].h / 2;
  const pull = (col: number[], side: "inL" | "outL") => {
    const target = (k: number) => (side === "inL" ? links[k].from : links[k].to);
    const key = new Map(
      col.map((u) => {
        const ks = nodes[u][side];
        const sum = ks.reduce((s, k) => s + links[k].value, 0);
        return [u, sum ? ks.reduce((s, k) => s + centre(target(k)) * links[k].value, 0) / sum : centre(u)] as const;
      }),
    );
    col.sort((a, b) => key.get(a)! - key.get(b)!);
    place(col);
  };
  for (let i = 0; i < 8; i++) {
    for (let k = 1; k <= last; k++) pull(columns[k], "inL");
    for (let k = last - 1; k >= 0; k--) pull(columns[k], "outL");
  }
  for (const nd of nodes) {
    let y = 0;
    for (const k of [...nd.outL].sort((a, b) => centre(links[a].to) - centre(links[b].to))) {
      links[k].sy = y;
      y += links[k].value * sc;
    }
    y = 0;
    for (const k of [...nd.inL].sort((a, b) => centre(links[a].from) - centre(links[b].from))) {
      links[k].ty = y;
      y += links[k].value * sc;
    }
  }
  return { nodes, links, chains, last, sc };
}

/*
 * 생키(12/04 다듬기)
 *  - 이름은 테두리 없는 글자: 첫 열은 마디 왼쪽, 끝 열 · 가운데 열은 오른쪽(가운데 열은 옅은 흐름 위라 그대로 읽혀요)
 *  - 흐름 사이 바탕색 틈(원형 · 도넛 조각 틈과 같은 문법), 흐름 색 = 출발 마디 색 → 도착 마디 색
 *  - 마디 색: 첫 열(출발)은 고른 색의 단계로 나눠 구분, 나머지 마디는 고른 색 그대로
 */
function Sankey({ c }: { c: Ctx }) {
  const { o, area, id, anim, bg, base } = c;
  const NODE_W = 16;
  const GAP = 20;
  const s = o.axisSize;
  const plotH = area.bot - area.top;
  const lay = sankeyLayout(c.labels, c.targets ?? [], c.series[0]?.values ?? [], plotH, GAP);
  const { nodes, links, chains, last, sc } = lay;
  if (!nodes.length) return null;
  const real = nodes.map((nd, u) => ({ nd, u })).filter(({ nd }) => !nd.pass);
  const val = (nd: SNode) => (o.values ? fmt(nd.value) : "");
  const textW = (nd: SNode) => tw(fit(nd.name, s, 180), s) + (o.values ? tw(val(nd), s) + 8 : 0);
  const sideW = (col: number) => Math.min(200, Math.max(0, ...real.filter(({ nd }) => nd.col === col).map(({ nd }) => textW(nd)))) + 14;
  const L = area.left + (last > 0 ? sideW(0) : 0);
  const R = area.right - sideW(last);
  const x = (col: number) => L + (last === 0 ? 0 : (col * (R - L - NODE_W)) / last);
  const top = area.top;
  // 마디 색: 첫 열은 단계(여러 색이면 차례로), 나머지는 고른 색
  const firsts = real.filter(({ nd }) => nd.col === 0 && last > 0).sort((a, b) => a.nd.y - b.nd.y);
  const shades = seriesColors(o, firsts.length);
  const colorOf = new Map<number, string>(firsts.map(({ u }, i) => [u, o.palette === "multi" ? shades[i] : mix(base, firsts.length > 1 ? (48 * i) / (firsts.length - 1) : 0, "var(--color-chart-tint)")]));
  const nodeColor = (u: number) => colorOf.get(u) ?? base;
  const ribbon = (chain: number[]) => {
    const seg = chain.map((k) => {
      const l = links[k];
      const a = nodes[l.from];
      const b = nodes[l.to];
      return { x0: x(a.col) + NODE_W, x1: x(b.col), y0: top + a.y + l.sy, y1: top + b.y + l.ty, h: l.value * sc, pass: !!b.pass };
    });
    let d = `M${f(seg[0].x0)} ${f(seg[0].y0)}`;
    for (const g of seg) {
      const m = (g.x0 + g.x1) / 2;
      d += ` C${f(m)} ${f(g.y0)} ${f(m)} ${f(g.y1)} ${f(g.x1)} ${f(g.y1)}`;
      if (g.pass) d += ` L${f(g.x1 + NODE_W)} ${f(g.y1)}`;
    }
    const end = seg[seg.length - 1];
    d += ` L${f(end.x1)} ${f(end.y1 + end.h)}`;
    for (let j = seg.length - 1; j >= 0; j--) {
      const g = seg[j];
      const m = (g.x0 + g.x1) / 2;
      d += ` C${f(m)} ${f(g.y1 + g.h)} ${f(m)} ${f(g.y0 + g.h)} ${f(g.x0)} ${f(g.y0 + g.h)}`;
      if (j > 0) d += ` L${f(g.x0 - NODE_W)} ${f(g.y0 + g.h)}`;
    }
    return { d: `${d} Z`, from: links[chain[0]].from, to: links[chain[chain.length - 1]].to, x0: seg[0].x0, x1: end.x1 };
  };
  const ribbons = chains.map(ribbon);
  return (
    <g>
      <defs>
        {ribbons.map((r, k) => (
          <linearGradient key={k} id={id(`sk${k}`)} gradientUnits="userSpaceOnUse" x1={f(r.x0)} x2={f(r.x1)} y1="0" y2="0">
            <stop offset="0" stopColor={nodeColor(r.from)} stopOpacity={0.42} />
            <stop offset="1" stopColor={nodeColor(r.to)} stopOpacity={0.26} />
          </linearGradient>
        ))}
      </defs>
      <g className={anim("dc-fade")}>
        {ribbons.map((r, k) => (
          <path key={k} d={r.d} fill={`url(#${id(`sk${k}`)})`} stroke={bg} strokeWidth={2} strokeLinejoin="round" />
        ))}
      </g>
      {real.map(({ nd, u }) => (
        <Bar key={u} d={roundRect(x(nd.col), top + nd.y, NODE_W, Math.max(2, nd.h), Math.min(6, nd.h / 2))} fill={nodeColor(u)} bg={bg} className={anim("dc-bar")} delay={nd.col * 80} />
      ))}
      {real.map(({ nd, u }) => {
        const cy = top + nd.y + nd.h / 2;
        const name = fit(nd.name, s, 180);
        const v = val(nd);
        const first = nd.col === 0 && last > 0;
        const end = nd.col === last;
        if (first || end) {
          return (
            <text key={`t${u}`} x={f(first ? x(nd.col) - 14 : x(nd.col) + NODE_W + 14)} y={f(cy + s * 0.36)} fontSize={s} textAnchor={first ? "end" : "start"}>
              <tspan fill={LABEL}>{name}</tspan>
              {v && (
                <tspan dx={8} fontWeight={700} fill={INK}>
                  {v}
                </tspan>
              )}
            </text>
          );
        }
        // 가운데 열: 마디 오른쪽, 옅은 흐름 위에 글자만(테두리 · 알약 없이)
        return (
          <text key={`t${u}`} x={f(x(nd.col) + NODE_W + 12)} y={f(cy + s * 0.36)} fontSize={s}>
            <tspan fill={LABEL}>{name}</tspan>
            {v && (
              <tspan dx={8} fontWeight={700} fill={INK}>
                {v}
              </tspan>
            )}
          </text>
        );
      })}
    </g>
  );
}

function Race({ c }: { c: Ctx }) {
  const { o, area, id, bg, colors } = c;
  const { series, labels } = c;
  if (!series.length || !labels.length) return null;
  const s = o.axisSize;
  const count = labels.length;
  const fr = Math.min(Math.max(c.frame ?? count - 1, 0), Math.max(count - 1, 0));
  const f0 = Math.floor(fr);
  const f1 = Math.min(f0 + 1, count - 1);
  const t = fr - f0;
  const bars = Math.max(1, Math.min(o.raceBars || 10, series.length));
  const rowH = (area.bot - area.top) / bars;
  const barH = Math.max(6, Math.min(56, (rowH * o.barWidth) / 100));
  let hi = 0;
  for (const se of series) for (const v of se.values) if (Number.isFinite(v)) hi = Math.max(hi, v);
  const nameW = Math.min(180, Math.max(0, ...series.map((se) => tw(se.name, s)))) + 24;
  const x0 = area.left + nameW;
  const vs = Math.max(16, Math.min(24, barH * 0.44));
  const full = Math.max(1, area.right - x0 - tw(fmt(hi), vs) - 20);
  // 시점마다 순위: 큰 값이 위, 같으면 앞 열이 위
  const rankAt = (at: number) =>
    series
      .map((se, k) => ({ k, v: Number.isFinite(se.values[at]) ? Math.max(0, se.values[at]) : 0 }))
      .sort((a, b) => b.v - a.v || a.k - b.k)
      .map((r, i) => ({ ...r, i }))
      .sort((a, b) => a.k - b.k);
  const from = rankAt(f0);
  const to = t > 0 ? rankAt(f1) : from;
  const lerp = (a: number, b: number) => a + (b - a) * t;
  // 지금 시점 큰 글자: 시점 이름이 길면 판 폭에 맞게 줄이고(제목 글자 크기 아래로는 안 줄여요), 그래도 넘치면 말줄임(QA: 긴 이름이 판 왼쪽 밖으로 나갔어요)
  const stamp = labels[Math.round(fr)] ?? "";
  const stampRoom = area.right - area.left;
  const stampBig = Math.round(Math.min(96, s * 4.4));
  const stampSize = Math.max(Math.min(stampBig, Math.round(s * 2)), Math.min(stampBig, Math.floor((stampBig * stampRoom) / Math.max(1, tw(stamp, stampBig)))));
  return (
    <g>
      <HDefs colors={colors} id={id} />
      <text x={f(area.right)} y={f(area.bot - 4)} textAnchor="end" fontSize={stampSize} fontWeight={700} fill="var(--color-chart-faint)" opacity={0.5}>
        {fit(stamp, stampSize, stampRoom)}
      </text>
      {series.map((se, k) => {
        const v = lerp(from[k].v, to[k].v);
        const i = lerp(Math.min(from[k].i, bars), Math.min(to[k].i, bars));
        const shown = lerp(from[k].i < bars ? 1 : 0, to[k].i < bars ? 1 : 0);
        const wd = hi > 0 ? Math.max(barH, (v / hi) * full) : barH;
        const y = area.top + i * rowH;
        const d = o.corner === "round" ? pill(x0, (rowH - barH) / 2, wd, barH) : roundRect(x0, (rowH - barH) / 2, wd, barH, 6);
        return (
          <g key={k} className="dc-move" style={{ transform: `translateY(${f(y)}px)`, opacity: shown }}>
            <text x={f(x0 - 20)} y={f(rowH / 2 + s * 0.36)} textAnchor="end" fontSize={s} fontWeight={o.axisBold ? 700 : 400} fill={MUTED}>
              {fit(se.name, s, 180)}
            </text>
            <Bar d={d} fill={`url(#${id(`h${k}`)})`} bg={bg} />
            {o.values && (
              <text y={f(rowH / 2 + vs * 0.36)} fontSize={vs} fontWeight={700} fill={INK} className="dc-move" style={{ transform: `translateX(${f(x0 + wd + 12)}px)` }}>
                {fmt(v)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** 지도가 모르는 국가 이름(편집 툴에서 알려 줘요) */
export const unknownCountries = (labels: string[]) => labels.filter((l) => l.trim() && countryKey(l) === null);

/** QA C-18: 같은 나라가 여러 행이라 합쳐진 것(나라 이름 · 행 수) */
export function duplicateCountries(labels: string[]) {
  const seen = new Map<string, { name: string; rows: number }>();
  for (const l of labels) {
    const key = countryKey(l ?? "");
    if (key === null) continue;
    const g = seen.get(key);
    if (g) g.rows += 1;
    else seen.set(key, { name: koreanName(key) || l, rows: 1 });
  }
  return [...seen.values()].filter((g) => g.rows > 1);
}

/* 세계 지도: 칠할 색 · 이름은 여기서 계산하고, 나라 모양은 WorldShapes가 필요할 때 불러와 그려요 */
function WorldMap({ c }: { c: Ctx }) {
  const { o, area, base, bg, anim } = c;
  const byKey = new Map<string, { value: number; name: string }>();
  c.labels.forEach((label, i) => {
    const key = countryKey(label ?? "");
    const v = c.series[0]?.values[i];
    if (key === null || !Number.isFinite(v)) return;
    const prev = byKey.get(key);
    byKey.set(key, { value: (prev?.value ?? 0) + v, name: prev?.name ?? label });
  });
  let lo = Infinity;
  let hi = -Infinity;
  for (const { value } of byKey.values()) [lo, hi] = [Math.min(lo, value), Math.max(hi, value)];
  if (!(hi >= lo)) [lo, hi] = [0, 0];
  const level = (v: number) => (hi > lo ? (v - lo) / (hi - lo) : 1);
  const fills: [string, string][] = [...byKey].map(([key, v]) => [key, mix(base, 88 * (1 - level(v.value)), bg)]);
  const names: [string, string][] = o.pointLabels ? [...byKey].sort((a, b) => b[1].value - a[1].value).map(([key, v]) => [key, v.name]) : [];
  return (
    <g>
      <ScaleLegend c={c} low={byKey.size ? fmt(lo) : "-"} high={byKey.size ? fmt(hi) : "-"} from={mix(base, 88, bg)} to={base} />
      <WorldShapes box={{ left: area.left, right: area.right, top: area.top, bot: area.bot + 30 }} fills={fills} names={names} bg={bg} nameSize={o.axisSize * 0.8} className={anim("dc-fade")} />
    </g>
  );
}

/* ───────────── 구성: 트리맵 · 선버스트 ───────────── */

type Rect = { x: number; y: number; w: number; h: number };
function worstRatio(areas: number[], side: number) {
  const sum = areas.reduce((a, b) => a + b, 0);
  const max = Math.max(...areas);
  const min = Math.min(...areas);
  return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
}
/** 정사각형에 가깝게 나누기(Bruls 외) — 큰 것부터, 결과는 넣은 순서 그대로 */
function squarify(values: number[], box: Rect): Rect[] {
  const out: Rect[] = values.map(() => ({ x: box.x, y: box.y, w: 0, h: 0 }));
  const total = values.reduce((a, v) => a + Math.max(v, 0), 0);
  if (total <= 0 || box.w <= 0 || box.h <= 0) return out;
  const k = (box.w * box.h) / total;
  const order = values
    .map((_, i) => i)
    .filter((i) => values[i] > 0)
    .sort((a, b) => values[b] - values[a]);
  let { x, y, w: wd, h } = box;
  let next = 0;
  while (next < order.length) {
    const side = Math.min(wd, h);
    const row = [order[next]];
    let areas = [values[order[next]] * k];
    next++;
    while (next < order.length) {
      const grown = [...areas, values[order[next]] * k];
      if (worstRatio(grown, side) > worstRatio(areas, side)) break;
      row.push(order[next]);
      areas = grown;
      next++;
    }
    const thick = areas.reduce((a, b) => a + b, 0) / side;
    let along = 0;
    row.forEach((idx, j) => {
      const len = areas[j] / thick;
      out[idx] = wd >= h ? { x, y: y + along, w: thick, h: len } : { x: x + along, y, w: len, h: thick };
      along += len;
    });
    if (wd >= h) {
      x += thick;
      wd -= thick;
    } else {
      y += thick;
      h -= thick;
    }
  }
  return out;
}
/** 묶음(상위 항목)별 항목 — 처음 나온 순서 */
function groupItems(groups: string[], values: number[]) {
  const names = [...new Set(groups)];
  return names.map((name) => {
    const members = groups.map((g, i) => (g === name ? i : -1)).filter((i) => i >= 0);
    return { name, members, total: members.reduce((a, i) => a + Math.max(values[i] || 0, 0), 0) };
  });
}
/** 묶음 색: 한 계열이면 고른 색을 옅게 단계, 여러 색이면 chart-n부터 차례로 */
function groupColor(o: ChartOpts, base: string, gi: number, n: number) {
  if (o.palette === "multi") return gi === 0 ? base : toned(chartVar(o.color + gi), o.tone);
  return n <= 1 ? base : mix(base, 58 * Math.pow(gi / (n - 1), 0.85), "var(--color-chart-tint)");
}

function Treemap({ c }: { c: Ctx }) {
  const { o, area, base, bg, id, anim } = c;
  const values = (c.series[0]?.values ?? []).map((v) => (Number.isFinite(v) ? v : 0));
  const groups = (c.groups ?? []).map((g) => (g ?? "").trim());
  const grouped = groups.some((g) => g !== "");
  const plot: Rect = { x: area.left, y: area.top - 20, w: area.right - area.left, h: area.bot + 20 - (area.top - 20) };
  const GG = 10;
  const IG = 5;
  const tiles: { r: Rect; label: string; value: number; color: string; light: boolean }[] = [];
  if (grouped) {
    const gs = groupItems(groups, values);
    const boxes = squarify(
      gs.map((g) => g.total),
      plot,
    );
    gs.forEach((g, gi) => {
      const b = boxes[gi];
      const col = groupColor(o, base, gi, gs.length);
      const inner = squarify(
        g.members.map((i) => values[i]),
        { x: b.x + GG / 2, y: b.y + GG / 2, w: b.w - GG, h: b.h - GG },
      );
      g.members.forEach((i, k) => tiles.push({ r: inner[k], label: c.labels[i] ?? "", value: values[i], color: k ? mix(col, Math.min(14 * k, 42), "var(--color-chart-tint)") : col, light: o.palette === "mono" && gi / Math.max(1, gs.length - 1) > 0.55 }));
    });
  } else {
    const boxes = squarify(values, plot);
    const order = values.map((_, i) => i).sort((a, b) => values[b] - values[a]);
    const rank = new Map(order.map((i, k) => [i, k]));
    values.forEach((v, i) => tiles.push({ r: boxes[i], label: c.labels[i] ?? "", value: v, color: groupColor(o, base, rank.get(i)!, values.length), light: o.palette === "mono" && rank.get(i)! / Math.max(1, values.length - 1) > 0.55 }));
  }
  const s = o.axisSize;
  return (
    <g>
      <defs>
        {tiles.map((t, i) => (
          <linearGradient key={i} id={id(`tm${i}`)} x1="0" x2="0.3" y1="0" y2="1">
            <stop offset="0" stopColor={t.color} />
            <stop offset="1" stopColor={t.color} stopOpacity={0.78} />
          </linearGradient>
        ))}
      </defs>
      {tiles.map((t, i) => {
        const x = t.r.x + IG / 2;
        const y = t.r.y + IG / 2;
        const wd = t.r.w - IG;
        const h = t.r.h - IG;
        if (wd <= 1 || h <= 1) return null;
        const r = o.corner === "round" ? Math.min(18, wd * 0.2, h * 0.2) : 4;
        const vs = Math.min(s * 1.3, 34);
        const showName = wd > Math.min(tw(t.label, s), 60) + 32 && h > s + 28;
        const showVal = o.values && showName && h > s + vs + 40 && wd > tw(fmt(t.value), vs) + 32;
        const ink = t.light ? ON_TINT : ON;
        return (
          <g key={i} className={anim("dc-pop")} style={{ animationDelay: `${i * 40}ms`, transformOrigin: `${f(x + wd / 2)}px ${f(y + h / 2)}px` }}>
            <Bar d={roundRect(x, y, wd, h, r)} fill={`url(#${id(`tm${i}`)})`} bg={bg} />
            {showName && (
              <text x={f(x + 16)} y={f(y + 16 + s * 0.86)} fontSize={s} fill={ink}>
                {fit(t.label, s, wd - 32)}
              </text>
            )}
            {showVal && (
              <text x={f(x + 16)} y={f(y + 16 + s * 0.86 + 10 + vs)} fontSize={vs} fontWeight={700} fill={ink}>
                {fmt(t.value)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

const TIERS = [1, 0.85, 0.7, 0.56, 0.44, 0.34, 0.26, 0.2];
function Sunburst({ c }: { c: Ctx }) {
  const { o, base, bg, id, anim } = c;
  const values = (c.series[0]?.values ?? []).map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  const raw = (c.groups ?? []).map((g) => (g ?? "").trim());
  const grouped = raw.some((g) => g !== "");
  // 묶음(큰 순서) · 안의 항목(큰 순서). 묶음 열이 없으면 항목마다 제 묶음
  const gs = groupItems(grouped ? raw : c.labels.map((l, i) => `${i}\u0000${l}`), values)
    .map((g) => ({ ...g, items: g.members.filter((i) => values[i] > 0).sort((a, b) => values[b] - values[a]) }))
    .filter((g) => g.total > 0)
    .sort((a, b) => b.total - a.total);
  const total = gs.reduce((n, g) => n + g.total, 0) || 1;
  const ls = o.legendSize;
  const pillH = Math.round(ls * 2.4);
  const side = o.legend && o.legendPos === "right";
  const gName = (g: (typeof gs)[number]) => (grouped ? g.name : (c.labels[g.members[0]] ?? ""));
  const multi = o.palette === "multi";
  const tone = (gi: number) => (multi ? { color: gi === 0 ? base : toned(chartVar(o.color + gi), o.tone), op: 1 } : { color: base, op: TIERS[gi] ?? 0.2 });
  const seen = (gi: number) => {
    const t = tone(gi);
    return t.op >= 1 ? t.color : mix(t.color, (1 - t.op * 0.88) * 100, bg);
  };
  // 범례는 8개까지 — 더 많으면 7개 + '기타'(QA: 항목이 많으면 오른쪽 범례가 판 위아래로 넘쳤어요). 8번째부터 조각은 모두 같은 옅은 단계라 '기타' 점도 그 색
  const LEG_MAX = 8;
  const restAt = gs.length > LEG_MAX ? LEG_MAX - 1 : gs.length;
  const restTotal = gs.slice(restAt).reduce((n, g) => n + g.total, 0);
  const legend: Legend[] = [
    ...gs.slice(0, restAt).map((g, gi) => ({ name: gName(g), color: seen(gi), value: `${Math.round((g.total / total) * 100)}%` })),
    ...(restTotal > 0 ? [{ name: c.otherLabel, color: multi ? "var(--color-chart-rest)" : seen(restAt), value: `${Math.round((restTotal / total) * 100)}%` }] : []),
  ];
  const pw = (l: Legend) => Math.min(280, pillWidth(l, pillH, ls));
  const lines = o.legend && !side ? legendLines(legend, pw).length : 0;
  const rowsH = lines * pillH + Math.max(0, lines - 1) * LEGEND_GAP;
  const top = c.headBottom + 36;
  const bot = H - 36;
  const t0 = top + (o.legend && o.legendPos === "top" ? rowsH + 24 : 0);
  const b0 = bot - (o.legend && o.legendPos === "bottom" ? rowsH + 24 : 0);
  const R = Math.max(60, Math.min(232, (b0 - t0) / 2));
  const cx = side ? 64 + R + 40 : W / 2;
  const cy = (t0 + b0) / 2;
  const hole = R * (grouped ? 0.36 : 0.5);
  const split = grouped ? R * 0.64 : hole;
  type Arc = { a0: number; a1: number; r0: number; r1: number; color: string; op: number; text: string; dark: boolean };
  const arcs: Arc[] = [];
  let a = -Math.PI / 2;
  gs.forEach((g, gi) => {
    const t = tone(gi);
    const a0 = a;
    const span = (g.total / total) * Math.PI * 2;
    if (grouped) arcs.push({ a0, a1: a0 + span, r0: hole, r1: split, color: t.color, op: t.op, text: gName(g), dark: t.op >= 0.5 });
    let b = a0;
    g.items.forEach((i, k) => {
      const sp = (values[i] / total) * Math.PI * 2;
      const op = grouped ? t.op * Math.max(0.3, 0.8 - k * 0.16) : t.op;
      arcs.push({ a0: b, a1: b + sp, r0: grouped ? split : hole, r1: R, color: t.color, op, text: `${Math.round((values[i] / total) * 100)}%`, dark: op >= 0.5 });
      b += sp;
    });
    a += span;
  });
  const rowH = Math.round(ls * 2.6) + LEGEND_GAP;
  const colX = cx + R + 64;
  const colW = Math.min(360, W - PAD_X - colX);
  const startY = cy - ((legend.length - 1) * rowH) / 2;
  return (
    <g>
      <defs>
        {arcs.map((ar, i) => (
          <linearGradient key={i} id={id(`sb${i}`)} x1="0" x2="0.3" y1="0" y2="1">
            <stop offset="0" stopColor={ar.color} stopOpacity={ar.op} />
            <stop offset="1" stopColor={ar.color} stopOpacity={ar.op * 0.75} />
          </linearGradient>
        ))}
      </defs>
      {arcs.map((ar, i) => {
        const mid = (ar.a0 + ar.a1) / 2;
        const rr = (ar.r0 + ar.r1) / 2;
        const room = Math.min((ar.a1 - ar.a0) * rr, (ar.r1 - ar.r0) * 1.5);
        const ts = ar.r1 <= split + 1 && grouped ? Math.min(22, ls) : 22;
        const show = o.values && tw(ar.text, ts) + 10 < room && ar.r1 - ar.r0 > ts + 8;
        return (
          <g key={i} className={anim("dc-pop")} style={{ animationDelay: `${i * 45}ms`, transformOrigin: `${f(cx)}px ${f(cy)}px` }}>
            <path d={sector(cx, cy, ar.r1, ar.a0, ar.a1, ar.r0)} fill={`url(#${id(`sb${i}`)})`} stroke={bg} strokeWidth={6} strokeLinejoin="round" />
            {show && (
              <text x={f(cx + rr * Math.cos(mid))} y={f(cy + rr * Math.sin(mid) + ts * 0.36)} fontSize={ts} fontWeight={700} textAnchor="middle" fill={ar.dark ? ON : INK}>
                {ar.text}
              </text>
            )}
          </g>
        );
      })}
      <text x={f(cx)} y={f(cy - 2)} fontSize={Math.max(22, Math.min(40, hole * 0.34))} fontWeight={700} textAnchor="middle" fill={INK}>
        {fmt(values.reduce((s, v) => s + v, 0))}
      </text>
      <text x={f(cx)} y={f(cy + Math.max(22, Math.min(40, hole * 0.34)) * 0.8)} fontSize={Math.max(14, Math.min(20, hole * 0.18))} textAnchor="middle" fill={MUTED}>
        {w.total}
      </text>
      {o.legend && side && legend.map((l, i) => <Pill key={i} l={l} x={colX} y={startY + i * rowH} wd={colW} h={Math.round(ls * 2.6)} size={ls} />)}
      {o.legend && !side && <LegendRow items={legend} y={o.legendPos === "top" ? top + pillH / 2 : H - 28 - pillH / 2} align={o.legendPos === "top" ? o.titleAlign : "center"} pillH={pillH} pillW={pw} size={ls} up={o.legendPos === "bottom"} />}
    </g>
  );
}

/* ───────────── 입구 ───────────── */

export function PlusChart(c: Ctx) {
  switch (c.kind) {
    case "histogram":
      return <Histogram c={c} />;
    case "density":
      return <Density c={c} />;
    case "box":
      return <BoxPlot c={c} />;
    case "violin":
      return <Violin c={c} />;
    case "strip":
      return <Strip c={c} />;
    case "scatter":
      return <XY c={c} bubble={false} />;
    case "bubble":
      return <XY c={c} bubble />;
    case "heatmap":
      return <Heatmap c={c} />;
    case "corr":
      return <Corr c={c} />;
    case "radar":
      return <RadarChart c={c} />;
    case "gantt":
      return <Gantt c={c} />;
    case "sankey":
      return <Sankey c={c} />;
    case "race":
      return <Race c={c} />;
    case "choropleth":
      return <WorldMap c={c} />;
    case "treemap":
      return <Treemap c={c} />;
    case "sunburst":
      return <Sunburst c={c} />;
    default:
      return null;
  }
}
