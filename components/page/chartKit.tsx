import type { ChartOpts, Align } from "./DataChart";
import { startPage } from "@/content/pages";

/**
 * chartKit — DataChart 공통 도구(크기 · 색 · 글자 폭 · 눈금 · 범례 알약 · 축). 12/04: DataChart.tsx에서 글자 그대로 옮겨
 * 새 차트 16종(DataChartPlus)과 함께 써요. 값·모양은 옮기기 전과 같아요.
 */
export const CHART_W = 960;
export const CHART_H = 600;
export const MAX_ITEMS = 12;
export const SOURCE_H = 48;
/** 차트 판 위 여백(제목 글자 윗면까지) — 아래 가로축 이름 밑 여백(약 30)과 맞춰요 */
export const EDGE_TOP = 32;
/** 범례 알약 사이 틈(메모 255: 10 → 14) */
export const LEGEND_GAP = 14;

export const W = CHART_W;
export const H = CHART_H;
export const PAD_X = 64;
export const INK = "var(--color-chart-ink)";
export const MUTED = "var(--color-chart-muted)";
export const LABEL = "var(--color-chart-label)";
export const STRONG = "var(--color-chart-strong)";
export const ON = "var(--color-text-on-brand)"; // 색 막대·조각 위 글자(낮·밤 모두 흰색)
export const ON_TINT = "var(--color-chart-on-tint)"; // 옅은 단계 막대 위 글자(낮·밤 모두 진하게)
export const TOTAL = "var(--color-chart-total)"; // 폭포 합계 막대
export const w = startPage.editor.words;

export const f = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : "0");
export const chartVar = (n: number) => `var(--color-chart-${((((n - 1) % 8) + 8) % 8) + 1})`;
export const mix = (c: string, pct: number, to: string) => (pct <= 0 ? c : `color-mix(in oklab, ${c} ${Math.round(100 - pct)}%, ${to})`);
export const toned = (c: string, tone: number) => (tone > 0 ? mix(c, tone * 0.9, "white") : tone < 0 ? mix(c, -tone * 0.9, "black") : c);
/** 계열 색: 한 계열(흰색을 섞어 단계) · 여러 색(chart-n부터 차례로) */
export function seriesColors(o: ChartOpts, n: number) {
  const base = toned(o.custom || chartVar(o.color), o.tone);
  if (o.palette === "multi") return Array.from({ length: n }, (_, i) => (i === 0 ? base : toned(chartVar(o.color + i), o.tone)));
  if (n <= 1) return [base];
  return Array.from({ length: n }, (_, i) => mix(base, 66 * Math.pow(i / (n - 1), 0.85), "var(--color-chart-tint)"));
}
/** 밝은 단계(흰색을 많이 섞은 색) 위 글자는 진하게 */
export const lightIdx = (o: ChartOpts, i: number, n: number) => o.palette === "mono" && n > 1 && 66 * Math.pow(i / (n - 1), 0.85) >= 38;

/** 글자 폭 어림(한글 1em · 영숫자 0.6em) */
export const tw = (s: string, size: number) => [...s].reduce((n, ch) => n + (/[ㄱ-힝]/.test(ch) ? 1 : /[A-Z0-9%#@MW]/.test(ch) ? 0.64 : 0.52) * size, 0);
export const fit = (s: string, size: number, max: number) => {
  if (tw(s, size) <= max) return s;
  let t = s;
  while (t.length > 1 && tw(`${t}…`, size) > max) t = t.slice(0, -1);
  return `${t}…`;
};
/*
 * 범례 칩 글자 폭 — 차트 글꼴(Pretendard) 실측, 1em = 100 · 한글 86.4.
 * tw(어림)는 한글을 1em으로 잡아 칩 오른쪽만 넓어졌어요(12/04 메모: 칩 양쪽 여백 같게) — 칩 너비만 이걸로 재고, 다른 배치는 tw 그대로
 */
const advance = (groups: Record<string, string>) => {
  const m = new Map<string, number>();
  for (const [v, chs] of Object.entries(groups)) for (const ch of chs) m.set(ch, Number(v));
  return m;
};
const ADV_400 = advance({"17": "’", "20": "'", "22": "ijl", "24": "I", "25": " .:;·", "26": "!,", "28": "\\", "31": "|", "32": "f", "33": "/", "34": "()[]t{}", "35": "r", "38": "\"”", "40": "1“", "42": "_", "43": "-°", "44": "^", "47": "*`–", "48": "?", "49": "TYvy", "50": "s", "51": "7xz", "52": "Jk", "53": "Lc", "54": "a", "55": "Veu", "56": "Fhn", "57": "Eo", "58": "gpq", "59": "2Zbd", "60": "05#P", "61": "689$&RSX", "62": "34BK", "63": "+<=>~±×÷€−", "65": "A", "69": "CD", "71": "GHU", "72": "N", "73": "OQ", "76": "…", "78": "w", "81": "W₩", "83": "m", "85": "M", "86": "%", "88": "@", "91": "→", "96": "—", "111": "℃"});
const ADV_700 = advance({"20": "'", "21": "’", "23": " ", "26": "ijl", "27": "I", "28": ".:;·", "29": ",", "31": "!", "32": "\\", "35": "f", "36": "|", "37": "/t", "38": "\"r", "39": "()[]{}", "43": "1”", "44": "°“", "45": "-", "46": "_", "47": "^", "48": "`–", "50": "Y", "53": "7Tvy", "54": "*?s", "55": "JLxz", "56": "Fack", "57": "e", "59": "Eo", "60": "hnu", "61": "2PVbdgpq", "62": "#", "63": "5$RS", "64": "3689BZ", "65": "&+<=>~±×÷−", "66": "04K€", "69": "X", "70": "DU", "71": "N", "72": "ACH", "73": "G", "75": "OQ", "81": "₩", "82": "w", "85": "…", "87": "@", "88": "Mm", "89": "W", "92": "→", "96": "%", "97": "—", "115": "℃"});
export const textW = (s: string, size: number, bold = false) =>
  ([...s].reduce((n, ch) => n + ((bold ? ADV_700 : ADV_400).get(ch) ?? (/[ㄱ-힝]/.test(ch) ? 86.4 : ch >= "\u2e80" ? 100 : 60)), 0) * size) / 100;
const fitW = (s: string, size: number, max: number, bold = false) => {
  if (textW(s, size, bold) <= max + 0.5) return s;
  let t = s;
  while (t.length > 1 && textW(`${t}…`, size, bold) > max + 0.5) t = t.slice(0, -1);
  return `${t}…`;
};
/**
 * 가로축 이름 자르기 — 12/05 QA: '대한민국'처럼 실제로는 들어가는 이름도 어림 폭(한글 1em) 때문에 '대한민…'으로 잘렸어요.
 * 어림으로 들어가던 이름은 그대로 두고, 잘리던 이름만 실측 폭으로 다시 재요(들어가면 전부, 아니면 실측 기준으로 자름)
 */
const fitAxis = (s: string, size: number, max: number, bold: boolean) => (tw(s, size) <= max ? s : fitW(s, size, max, bold));
export const fmt = (v: number) =>
  Math.abs(v) >= 1000
    ? v.toLocaleString("ko-KR", { maximumFractionDigits: 0 })
    : Math.round(v * 100) === 0 && v !== 0 && Number.isFinite(v)
      ? // 12/05 QA: 0.003처럼 아주 작은 값이 둘째 자리 반올림으로 '0'이 되던 문제 → 그런 값만 유효숫자 두 자리(0.0029)
        v.toFixed(Math.min(20, 1 - Math.floor(Math.log10(Math.abs(v))))).replace(/0+$/, "")
      : String(Math.round(v * 100) / 100);
export const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;

/** 항목 이름 줄이기: 모두 같은 앞·뒤 부분(예: '2026/07/' · ' GMT+9')을 구분자 단위로 떼어 낸 뒤 자르기 */
export function shortenLabels(labels: string[]) {
  if (labels.length < 2) return labels;
  const avg = labels.reduce((n, l) => n + l.length, 0) / labels.length;
  if (avg <= 8) return labels;
  const sep = /[\s/\-.:_]/;
  let pre = labels[0];
  for (const l of labels) while (!l.startsWith(pre)) pre = pre.slice(0, -1);
  while (pre && !sep.test(pre[pre.length - 1])) pre = pre.slice(0, -1);
  let suf = labels[0];
  for (const l of labels) while (!l.endsWith(suf)) suf = suf.slice(1);
  while (suf && !sep.test(suf[0])) suf = suf.slice(1);
  return labels.map((l) => l.slice(pre.length, l.length - suf.length).trim() || l);
}

export function sector(cx: number, cy: number, r: number, a0: number, a1: number, inner = 0) {
  const full = a1 - a0 >= Math.PI * 2 - 1e-6;
  if (full) {
    const outer = `M${f(cx - r)} ${f(cy)} A${r} ${r} 0 1 1 ${f(cx + r)} ${f(cy)} A${r} ${r} 0 1 1 ${f(cx - r)} ${f(cy)} Z`;
    return inner ? `${outer} M${f(cx - inner)} ${f(cy)} A${inner} ${inner} 0 1 0 ${f(cx + inner)} ${f(cy)} A${inner} ${inner} 0 1 0 ${f(cx - inner)} ${f(cy)} Z` : outer;
  }
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p = (rr: number, a: number) => `${f(cx + rr * Math.cos(a))} ${f(cy + rr * Math.sin(a))}`;
  if (!inner) return `M${f(cx)} ${f(cy)} L${p(r, a0)} A${r} ${r} 0 ${large} 1 ${p(r, a1)} Z`;
  return `M${p(r, a0)} A${r} ${r} 0 ${large} 1 ${p(r, a1)} L${p(inner, a1)} A${inner} ${inner} 0 ${large} 0 ${p(inner, a0)} Z`;
}
/** 위 두 모서리만 둥근 막대(누적 막대의 맨 위 조각 · 아래로 내려가는 막대는 flip) */
export function topRound(x: number, y: number, wd: number, h: number, r: number, flip = false) {
  const rr = Math.max(0, Math.min(r, wd / 2, h));
  if (flip) return `M${f(x)} ${f(y)} H${f(x + wd)} V${f(y + h - rr)} Q${f(x + wd)} ${f(y + h)} ${f(x + wd - rr)} ${f(y + h)} H${f(x + rr)} Q${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - rr)} Z`;
  return `M${f(x)} ${f(y + h)} V${f(y + rr)} Q${f(x)} ${f(y)} ${f(x + rr)} ${f(y)} H${f(x + wd - rr)} Q${f(x + wd)} ${f(y)} ${f(x + wd)} ${f(y + rr)} V${f(y + h)} Z`;
}

/** 보기 좋은 눈금(1·2·2.5·5 × 10ⁿ 간격) */
export function niceStep(raw: number) {
  const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const m = raw / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}
export function scale(lo0: number, hi0: number, top: number, bot: number, fixed?: number[]) {
  let ticks: number[];
  if (fixed) ticks = fixed;
  else {
    const lo = Math.min(0, lo0);
    const hi = Math.max(0, hi0);
    const step = niceStep((hi - lo || 1) / 5);
    const min = Math.floor(lo / step) * step;
    const max = Math.ceil(hi / step) * step || step;
    ticks = [];
    for (let t = min; t <= max + step / 2; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
  }
  const min = ticks[0];
  const span = ticks[ticks.length - 1] - min || 1;
  return { ticks, y: (v: number) => bot - ((v - min) / span) * (bot - top) };
}

export type Legend = { name: string; color: string; value?: string; line?: boolean; /** 버블 크기 범례(큰 원 안 작은 원) */ size?: boolean };
export type Box = { left: number; right: number; top: number; bot: number };


export function highlightIndex(values: number[], o: ChartOpts) {
  if (o.highlight === "none" || values.length === 0) return -1;
  const top = values.reduce((a, b) => (o.highlight === "max" ? (b > a ? b : a) : b < a ? b : a));
  return values.indexOf(top);
}

/* ── 범례 ── */
/** 칩 왼쪽 표시(점 · 선 · 크기 원) 폭 */
const markW = (l: Legend, size: number) => (l.line ? size * 1.1 : l.size ? size * 1.3 + 4 : size * 0.9);
/** 범례 칩 너비: 여백 · 표시 · 12 · 이름 · (16 · 값) · 여백 — 양쪽 여백은 칩 높이의 0.3배로 같아요 */
export const pillWidth = (l: Legend, h: number, size: number) => Math.ceil(h * 0.6 + markW(l, size) + 12 + textW(l.name, size) + (l.value ? 16 + textW(l.value, size, true) : 0));
export function Pill({ l, x, y, wd, h, size }: { l: Legend; x: number; y: number; wd: number; h: number; size: number }) {
  const pad = h * 0.3;
  const tx = pad + markW(l, size) + 12;
  return (
    <g transform={`translate(${f(x)} ${f(y)})`}>
      <rect x={0} y={-h / 2} width={wd} height={h} rx={h / 2} fill="var(--color-chart-pill)" />
      {l.line ? (
        <rect x={pad} y={-2.5} width={size * 1.1} height={5} rx={2.5} fill={l.color} />
      ) : l.size ? (
        <g fill={l.color} fillOpacity={0.24} stroke={l.color} strokeWidth={2}>
          <circle cx={pad + size * 0.22} cy={size * 0.43 - size * 0.22} r={size * 0.22 - 1} />
          <circle cx={pad + size * 0.44 + 4 + size * 0.43} cy={0} r={size * 0.43 - 1} />
        </g>
      ) : (
        <circle cx={pad + size * 0.45} cy={0} r={size * 0.45} fill={l.color} />
      )}
      <text x={tx} y={size * 0.36} fontSize={size} fill={LABEL}>
        {fitW(l.name, size, wd - tx - pad - (l.value ? textW(l.value, size, true) + 16 : 0))}
      </text>
      {l.value && (
        <text x={wd - pad} y={size * 0.36} fontSize={size} fontWeight={700} textAnchor="end" fill={INK}>
          {l.value}
        </text>
      )}
    </g>
  );
}
/** 범례 알약을 폭 안에서 여러 줄로(넘치면 다음 줄) */
export function legendLines(items: Legend[], pillW: (l: Legend) => number, maxW = W - PAD_X * 2) {
  const lines: { l: Legend; w: number }[][] = [[]];
  let used = 0;
  for (const l of items) {
    const wd = Math.min(pillW(l), maxW);
    if (used > 0 && used + LEGEND_GAP + wd > maxW) {
      lines.push([]);
      used = 0;
    }
    lines[lines.length - 1].push({ l, w: wd });
    used += (used > 0 ? LEGEND_GAP : 0) + wd;
  }
  return lines;
}
export function LegendRow({ items, y, align, pillH, pillW, size, up = false }: { items: Legend[]; y: number; align: Align; pillH: number; pillW: (l: Legend) => number; size: number; up?: boolean }) {
  const lines = legendLines(items, pillW);
  return (
    <g>
      {lines.map((line, li) => {
        const lw = line.reduce((n, p) => n + p.w, 0) + (line.length - 1) * LEGEND_GAP;
        let x = align === "left" ? PAD_X : align === "right" ? W - PAD_X - lw : (W - lw) / 2;
        const ly = up ? y - (lines.length - 1 - li) * (pillH + LEGEND_GAP) : y + li * (pillH + LEGEND_GAP);
        return line.map((p, i) => {
          const el = <Pill key={`${li}-${i}`} l={p.l} x={x} y={ly} wd={p.w} h={pillH} size={size} />;
          x += p.w + LEGEND_GAP;
          return el;
        });
      })}
    </g>
  );
}
export function LegendCol({ items, x, cy, pillH, pillW, size }: { items: Legend[]; x: number; cy: number; pillH: number; pillW: (l: Legend) => number; size: number }) {
  const gap = LEGEND_GAP;
  const y0 = cy - ((items.length - 1) * (pillH + gap)) / 2;
  return (
    <g>
      {items.map((l, i) => (
        <Pill key={i} l={l} x={x} y={y0 + i * (pillH + gap)} wd={pillW(l)} h={pillH} size={size} />
      ))}
    </g>
  );
}

/* ── 축 ── */
export function Axis({ sc, box, o, text }: { sc: ReturnType<typeof scale>; box: Box; o: ChartOpts; text: (t: number) => string }) {
  return (
    <g>
      {sc.ticks.map((t, i) => (
        <g key={i}>
          {o.grid && i > 0 && <line x1={box.left} x2={box.right} y1={f(sc.y(t))} y2={f(sc.y(t))} stroke="var(--color-grey-100)" strokeWidth={2} strokeLinecap="round" />}
          {o.ticks && (
            <text x={box.left - 16} y={f(sc.y(t) + o.axisSize * 0.36)} fontSize={o.axisSize * 0.9} fontWeight={o.axisBold ? 700 : 400} textAnchor="end" fill="var(--color-chart-faint)">
              {text(t)}
            </text>
          )}
        </g>
      ))}
      {sc.ticks[0] < 0 && <line x1={box.left} x2={box.right} y1={f(sc.y(0))} y2={f(sc.y(0))} stroke="var(--color-grey-200)" strokeWidth={2} />}
    </g>
  );
}
/** QA C-15: '자동'이면 가로로 들어가는지 먼저 보고, 겹치면 대각선으로 — 회전해도 겹칠 때만 XLabels가 건너뛰어요 */
export function resolveXDir(labels: string[], width: number, line: boolean, o: ChartOpts): "h" | "diag" | "v" {
  if (o.xDir !== "auto") return o.xDir;
  const n = labels.length;
  if (n < 2) return "h";
  const slot = line ? (width - 40) / (n - 1) : width / n;
  const widths = labels.map((l) => Math.min(tw(l, o.axisSize), o.axisSize * 4)).sort((a, b) => a - b);
  return Math.ceil((widths[Math.floor(widths.length / 2)] + 12) / Math.max(slot, 1)) <= 1 ? "h" : "diag";
}

export function XLabels({ labels, box, o, line, strongIdx, keepLast = false }: { labels: string[]; box: Box; o: ChartOpts; line: boolean; strongIdx: number; keepLast?: boolean }) {
  const n = labels.length;
  if (!n) return null;
  const slot = line ? (n > 1 ? (box.right - box.left - 40) / (n - 1) : 0) : (box.right - box.left) / n;
  const xAt = (i: number) => (line ? box.left + 24 + slot * i : box.left + slot * i + slot / 2);
  const s = o.axisSize;
  const dir = resolveXDir(labels, box.right - box.left, line, o);
  // 간격은 '가운데 길이' 글자 기준(12/02 QA: 폭포의 짧은 '합계' 하나 때문에 모든 이름이 '서…'처럼 잘리던 문제)
  const widths = labels.map((l) => Math.min(tw(l, s), s * 4)).sort((a, b) => a - b);
  const typical = widths[Math.floor(widths.length / 2)];
  const every = dir === "h" ? Math.max(1, Math.ceil((typical + 12) / Math.max(slot, 1))) : Math.max(1, Math.ceil((s * 1.3) / Math.max(slot, 1)));
  const maxW = dir === "h" ? Math.max(s * 2, slot * every - 8) : s * 6;
  return (
    <g>
      {labels.map((l, i) => {
        if (i % every !== 0 && i !== n - 1) return null;
        if (i === n - 1 && i % every !== 0 && every > 1 && !keepLast) return null;
        // 마지막 이름(폭포의 '합계')을 늘 보여 줄 때는 바로 앞 이름과 겹치지 않게 비켜요
        if (keepLast && i !== n - 1 && n - 1 - i < every) return null;
        const x = xAt(i);
        const strong = i === strongIdx;
        const common = { fontSize: s, fontWeight: strong || o.axisBold ? 700 : 400, fill: strong ? INK : MUTED };
        if (dir === "h")
          return (
            <text key={i} x={f(x)} y={box.bot + 44} textAnchor="middle" {...common}>
              {fitAxis(l, s, maxW, common.fontWeight === 700)}
            </text>
          );
        const rot = dir === "diag" ? -40 : -90;
        return (
          <text key={i} transform={`translate(${f(x)} ${f(box.bot + 30)}) rotate(${rot})`} textAnchor="end" dy={dir === "v" ? s * 0.36 : 0} {...common}>
            {fitAxis(l, s, maxW, common.fontWeight === 700)}
          </text>
        );
      })}
    </g>
  );
}
