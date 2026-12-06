import { NEEDS, type ChartType } from "./chartCatalog";
import { countryKey } from "./countries";
import { dateColumns, DAY_MS, parseDate } from "./table-dates";
import type { Table } from "./readTable";

/**
 * chartColumns — 12/04 새 16종이 쓰는 열 고르기 · 데이터 정리(팀 서비스 MAC Studio lib/chart-data.ts prepareData와 같은 규칙).
 * 기존 12종은 EditorTool의 원래 코드 그대로 쓰고, 여기는 새 16종만 거쳐요.
 *  - 관측값 차트(히스토그램 · 박스 · 산점도 · 간트 · 생키 · 지도 …): 그릴 열 중 하나라도 숫자(날짜)가 아니면 그 행은 빼요 — 빈 칸은 0이 아니라 '없는 값'
 *  - 관측값 차트는 '표시할 항목 수'를 쓰지 않아요(팀 서비스와 같아요)
 */

/** 새 16종이 따로 쓰는 열(-1 = 고르지 않음) */
export type PlusCols = { x: number; size: number; target: number; start: number; end: number; group: number };
export const NO_COLS: PlusCols = { x: -1, size: -1, target: -1, start: -1, end: -1, group: -1 };

const num = (v?: string) => Number((v ?? "").replace(/,/g, ""));
const isNum = (v?: string) => (v ?? "").trim() !== "" && Number.isFinite(num(v));

/** 표의 열 종류 — 숫자 · 0 이상 숫자 · 글자 · 날짜 */
export type ColKinds = { nums: number[]; positive: number[]; texts: number[]; dates: number[]; countries: number[] };
export function colKinds(t: Table): ColKinds {
  const nums = t.cols.map((c, i) => (c.type === "number" ? i : -1)).filter((i) => i >= 0);
  const texts = t.cols.map((c, i) => (c.type === "text" ? i : -1)).filter((i) => i >= 0);
  const positive = nums.filter((i) => t.rows.every((r) => r[i] === "" || num(r[i]) >= 0) && t.rows.some((r) => num(r[i]) > 0));
  // QA C-12: 국가 이름·코드로 알아볼 수 있는 값이 절반 이상인 글자 열(세계 지도에 필요)
  const countries = texts.filter((i) => {
    const vals = t.rows.map((r) => (r[i] ?? "").trim()).filter(Boolean);
    return vals.length > 0 && vals.filter((v) => countryKey(v) !== null).length * 2 >= vals.length;
  });
  return { nums, positive, texts, dates: dateColumns(t.rows, t.cols.length), countries };
}

/** 이 표로 그 차트를 그릴 수 있나요 — 기존 12종은 원래 규칙 그대로(0보다 큰 값 · 숫자 열 하나) */
export function canDraw(k: ChartType, ck: ColKinds) {
  const n = NEEDS[k];
  if (n.dates) return ck.dates.length >= 2;
  if (n.flow) return ck.texts.length >= 2 && ck.nums.length >= 1;
  if (n.map) return ck.countries.length > 0 && ck.nums.length >= 1;
  if (n.xy) return ck.nums.length >= (n.size ? 3 : 2);
  if (k === "corr") return ck.nums.length >= 2;
  return n.positive ? ck.positive.length > 0 : ck.nums.length > 0;
}
/** 못 그리는 까닭(문구 키) — 기존 12종은 원래 두 가지(숫자 열 없음 · 0보다 큰 값 없음)만 */
export type Lack = "" | "pair" | "positive" | "two" | "three" | "dates" | "flow" | "map";
export function lackOf(k: ChartType, ck: ColKinds): Lack {
  if (canDraw(k, ck)) return "";
  const n = NEEDS[k];
  if (n.dates) return "dates";
  if (n.flow) return "flow";
  if (n.map) return ck.nums.length === 0 ? "pair" : "map";
  if (n.xy) return n.size ? "three" : "two";
  if (k === "corr") return "two";
  return ck.nums.length === 0 ? "pair" : n.positive ? "positive" : "";
}

/** 값이 겹치는(묶음처럼 보이는) 정도 — 작을수록 같은 값이 여러 번 */
function uniqRatio(t: Table, i: number) {
  const vals = t.rows.map((r) => (r[i] ?? "").trim()).filter(Boolean);
  return new Set(vals).size / (vals.length || 1);
}

/**
 * 새 차트로 바꿀 때 처음 고를 열 — 팀 서비스 데이터 형식 안내의 열 순서와 같은 짐작
 * (산점도: 이름 · X · Y / 버블: + 크기 / 간트: 작업 · 시작 · 종료 / 생키: 출발 · 도착 · 값 / 트리맵: 묶음 · 항목 · 값 / 레이스: 시간 · 계열들)
 */
export function plusDefaults(k: ChartType, t: Table, ck: ColKinds, pickLabel: (cols: number[]) => number) {
  const n = NEEDS[k];
  const words = ck.texts.filter((i) => !ck.dates.includes(i));
  const byRepeat = (cols: number[]) => [...cols].sort((a, b) => uniqRatio(t, a) - uniqRatio(t, b));
  const cols: PlusCols = { ...NO_COLS };
  let labelCol = 0;
  let valueCols: number[] = ck.nums.slice(0, 1);
  if (n.dates) {
    cols.start = ck.dates[0] ?? -1;
    cols.end = ck.dates[1] ?? ck.dates[0] ?? -1;
    labelCol = words[0] ?? 0;
  } else if (n.flow) {
    labelCol = words[0] ?? ck.texts[0] ?? 0;
    cols.target = words.find((i) => i !== labelCol) ?? ck.texts.find((i) => i !== labelCol) ?? -1;
    valueCols = (ck.positive.length ? ck.positive : ck.nums).slice(0, 1);
  } else if (n.xy) {
    cols.x = ck.nums[0] ?? -1;
    valueCols = [ck.nums[1] ?? ck.nums[0]].filter((i) => i !== undefined);
    if (n.size) cols.size = ck.positive.find((i) => i !== cols.x && i !== valueCols[0]) ?? ck.nums[2] ?? -1;
    labelCol = words.length ? pickLabel(words) : 0;
  } else if (n.obs === "grouped") {
    labelCol = byRepeat(words)[0] ?? 0;
  } else if (n.obs === "pooled") {
    labelCol = words[0] ?? 0;
    if (k === "corr") valueCols = ck.nums.slice(0, n.max ?? 8);
  } else if (n.map) {
    const hits = (i: number) => t.rows.filter((r) => countryKey(r[i] ?? "") !== null).length;
    labelCol = [...words].sort((a, b) => hits(b) - hits(a))[0] ?? 0;
  } else if (n.race) {
    // QA C-13: 시점 열은 첫 열로 고정하지 않고 날짜 열 → 이름이 연도·월·시점 같은 열 → 첫 열 순서로 찾아요
    const timeName = /연도|년도|년|월|일|시점|기간|날짜|date|year|month|time/i;
    labelCol = ck.dates[0] ?? t.cols.findIndex((c) => timeName.test(c.name)) ;
    if (labelCol < 0) labelCol = 0;
    valueCols = ck.nums.filter((i) => i !== labelCol).slice(0, 1);
  } else if (n.group) {
    labelCol = words.length ? pickLabel(words) : 0;
    cols.group = byRepeat(words.filter((i) => i !== labelCol))[0] ?? -1;
    valueCols = (ck.positive.length ? ck.positive : ck.nums).slice(0, 1);
  } else {
    // 히트맵 · 레이더: 항목(행) 이름 + 숫자 열. QA ②: 그룹 막대처럼 처음엔 1개만 체크하고 나머지는 이용자가 고르게 해요(상관 행렬은 위에서 여러 개)
    labelCol = words.length ? pickLabel(words) : 0;
    valueCols = ck.nums.filter((i) => i !== labelCol).slice(0, 1);
  }
  return { labelCol, valueCols, cols };
}

export type PlusData = {
  labels: string[];
  series: { name: string; values: number[] }[];
  x?: number[];
  xName?: string;
  sizes?: number[];
  sizeName?: string;
  targets?: string[];
  starts?: number[];
  ends?: number[];
  groups?: string[];
  cut: boolean;
};

/** 행 범위 · 정렬 · 개수 → 새 16종 차트 데이터 */
export function plusData(t: Table, k: ChartType, rows: string[][], labelCol: number, vcs: number[], c: PlusCols, sort: number, count: number): PlusData {
  const n = NEEDS[k];
  const vc = vcs[0] ?? -1;
  let rs = rows;
  if (n.obs) {
    const needed = [n.dates ? -1 : vc, n.xy ? c.x : -1, n.size ? c.size : -1, ...(k === "corr" ? vcs.slice(1) : [])].filter((i) => i >= 0);
    rs = rs.filter((r) => needed.every((i) => isNum(r[i])));
    if (n.dates) rs = rs.filter((r) => parseDate(r[c.start]) !== null && parseDate(r[c.end]) !== null);
  }
  // QA C-01: 빈 칸은 0이 아니라 "값 없음"(NaN)으로 — 그리는 쪽이 건너뛰어요
  const cell = (r: string[], i: number) => ((r[i] ?? "").trim() === "" ? NaN : num(r[i]) || 0);
  const v0 = (r: string[]) => (n.multi ? vcs.reduce((s, ci) => s + (Number.isFinite(cell(r, ci)) ? cell(r, ci) : 0), 0) : num(r[vc]) || 0);
  const name = (r: string[]) => r[labelCol] ?? "";
  if (n.sort) {
    if (sort === 1) rs = [...rs].sort((a, b) => v0(b) - v0(a));
    if (sort === 2) rs = [...rs].sort((a, b) => v0(a) - v0(b));
    if (sort === 3) rs = [...rs].sort((a, b) => name(a).localeCompare(name(b), "ko", { numeric: true }));
    if (sort === 4) rs = [...rs].sort((a, b) => name(b).localeCompare(name(a), "ko", { numeric: true }));
  }
  if (!n.obs && count > 0) rs = rs.slice(0, count);
  // 한 번에 그리는 최대 행: 관측값 5,000 · 레이스 시점 200 · 트리맵 · 선버스트 100 · 나머지는 기존 막대와 같은 30
  // QA C-05: 통계(구간 개수 · 사분위 · 밀도 · 상관)는 고른 행 전체로 계산해요(앞 5,000행만 쓰면 뒤쪽 그룹이 통째로 빠져요).
  // 점을 하나하나 그리는 차트(점그림 · 산점도 · 버블)만 5,000개로 고르게 줄여 그려요(앞에서 자르지 않고 일정 간격으로)
  const dots = k === "strip" || k === "scatter" || k === "bubble";
  const whole = n.obs === "pooled" || (n.obs === "grouped" && !dots);
  const limit = whole ? Infinity : n.obs ? 5000 : n.race ? 200 : n.group ? 100 : 30;
  const cut = rs.length > limit;
  if (cut && dots) {
    const step = rs.length / limit;
    rs = Array.from({ length: limit }, (_, i) => rs[Math.floor(i * step)]);
  } else rs = rs.slice(0, limit);
  const val = (r: string[], i: number) => num(r[i]) || 0;
  const head = (i: number) => t.cols[i]?.name ?? "";
  return {
    labels: rs.map((r) => r[labelCol] ?? ""),
    // 간트는 값 열이 없어요 — 요약 칸(항목 수 · 평균 · 최댓값)은 작업 기간(일)으로
    series: n.dates
      ? [{ name: "", values: rs.map((r) => Math.round(((parseDate(r[c.end]) ?? 0) - (parseDate(r[c.start]) ?? 0)) / DAY_MS) + 1) }]
      : vcs.map((ci) => ({ name: head(ci), values: rs.map((r) => (n.obs ? val(r, ci) : cell(r, ci))) })),
    x: n.xy ? rs.map((r) => val(r, c.x)) : undefined,
    xName: n.xy ? head(c.x) : undefined,
    sizes: n.size && c.size >= 0 ? rs.map((r) => val(r, c.size)) : undefined,
    sizeName: n.size && c.size >= 0 ? head(c.size) : undefined,
    targets: n.flow ? rs.map((r) => r[c.target] ?? "") : undefined,
    starts: n.dates ? rs.map((r) => parseDate(r[c.start]) ?? 0) : undefined,
    ends: n.dates ? rs.map((r) => parseDate(r[c.end]) ?? 0) : undefined,
    groups: n.group && c.group >= 0 ? rs.map((r) => (r[c.group] ?? "").trim()) : undefined,
    cut,
  };
}
