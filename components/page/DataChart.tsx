import { forwardRef, useId } from "react";
import { smoothPath } from "@/lib/tossCharts";
import { CHART_FONTS } from "@/lib/chart-fonts";
import type { ChartType } from "@/lib/chartCatalog";
import { isPlus, isScaleKind, noLegend, ownLegend, PlusChart, SCALE_W, type PlusData } from "./DataChartPlus";

/**
 * DataChart — 올린 표의 값으로 그리는 차트(SVG, 기본 960×600 + 여백 + 출처 줄). 편집 툴 미리보기와 다운로드 그림이 같은 SVG예요.
 * 12종(팀 서비스 MAC Studio 이용 가능 차트와 같은 목록): 막대 · 그룹 막대 · 누적 막대 · 100% 누적 · 오차 막대 · 폭포 · 파레토 · 선 · 면적 · 누적 면적 · 원형 · 도넛.
 * 디자인은 기존 편집 툴 차트(메모 176·186·196 — 비핸스 Peaktime식 둥근 그라데이션 + 토스 차트 문법) 그대로 넓혔어요:
 *  - 막대: 넓고 둥근 막대, 위가 옅고 아래로 진한 그라데이션, 값은 막대 안 아래에 큼직하게(들어가지 않으면 위에)
 *  - 여러 계열: 고른 색 한 계열(흰색을 섞어 단계를 나눔) 또는 '여러 색'(chart-1~8)
 *  - 누적: 조각 사이에 바탕색 틈, 맨 위 조각만 둥근 모서리
 *  - 선: 왼→오 진해지는 선 + 아래로 옅어지는 면, 끝점은 빛 번진 동그라미 + 값 알약
 *  - 원형·도넛: 한 색 계열(큰 조각일수록 진하게) + 흰 틈, 도넛 가운데에 합계
 *  - 범례: 둥근 알약(위·아래·오른쪽)
 * 색은 모두 토큰(var(--color-…))과 color-mix — 다운로드할 때 lib/exportChart가 실제 색으로 바꿔요.
 * 12/02(메모 285): 밤 모드에선 차트도 어두운 바탕 · 밝은 글자(chart-* 토큰). 내려받는 그림은 지금 보이는 모드 그대로예요.
 */
export type DataKind = ChartType;
export type Align = "left" | "center" | "right";
export type Series = { name: string; values: number[] };
export type ChartOpts = {
  color: number; // 1~8 = --color-chart-n
  custom: string; // 직접 고른 색(#rrggbb) — 비우면 color
  palette: "mono" | "multi";
  tone: number; // 명암 −50(어둡게) ~ 50(밝게)
  corner: "round" | "square";
  highlight: "max" | "min" | "none";
  curve: "smooth" | "straight";
  points: boolean;
  values: boolean;
  grid: boolean;
  ticks: boolean;
  axisTitle: boolean;
  axisSize: number;
  axisBold: boolean;
  xDir: "auto" | "h" | "diag" | "v";
  legend: boolean;
  legendPos: "top" | "bottom" | "right";
  legendSize: number;
  showTitle: boolean;
  titleSize: number;
  titleBold: boolean;
  titleAlign: Align;
  subtitle: string;
  subSize: number;
  subBold: boolean;
  subAlign: Align;
  barWidth: number; // 막대 두께 % (남는 폭이 간격)
  groupRest: boolean; // 원형: 6번째부터 '기타'로
  margin: [number, number, number, number]; // 위 · 오른쪽 · 아래 · 왼쪽
  source: string;
  font: string;
  /** 12/04 새 16종 옵션 — 산점도 · 버블 · 지도: 점(국가) 이름 쓰기 / 히스토그램: 구간 너비(0 = 자동) / 밀도 · 바이올린: 곡선 부드러움(자동의 %) / 바 차트 레이스: 한 번에 보이는 막대 수 */
  pointLabels: boolean;
  binWidth: number;
  smoothing: number;
  raceBars: number;
};
export const DEFAULT_OPTS: ChartOpts = {
  color: 1,
  custom: "",
  palette: "mono",
  tone: 0,
  corner: "round",
  highlight: "max",
  curve: "straight", // QA C-06: 기본은 직선(곡선은 값 범위를 넘을 수 있어 선택 시 단조 보간)
  points: false,
  values: true,
  grid: false,
  ticks: false,
  axisTitle: false,
  axisSize: 20,
  axisBold: false,
  xDir: "auto",
  legend: false,
  legendPos: "top",
  legendSize: 20,
  showTitle: true,
  titleSize: 35, // 12/03: 40 → 36 → 35(사용자 지정 값)
  titleBold: true,
  titleAlign: "left",
  subtitle: "",
  subSize: 22,
  subBold: false,
  subAlign: "left",
  barWidth: 80,
  groupRest: true,
  margin: [0, 0, 0, 0],
  source: "",
  font: CHART_FONTS[0].label,
  pointLabels: false,
  binWidth: 0,
  smoothing: 100,
  raceBars: 10,
};
import { CHART_W, CHART_H, SOURCE_H, EDGE_TOP, LEGEND_GAP, W, H, PAD_X, INK, MUTED, LABEL, STRONG, ON, ON_TINT, TOTAL, w, f, chartVar, mix, toned, seriesColors, lightIdx, tw, fit, fmt, signed, shortenLabels, sector, topRound, scale, highlightIndex, Pill, pillWidth, textW, legendLines, LegendRow, LegendCol, Axis, XLabels, resolveXDir } from "./chartKit";
import type { Legend, Box } from "./chartKit";
export { CHART_W, CHART_H, MAX_ITEMS } from "./chartKit";
export const chartSize = (o: ChartOpts) => ({ w: CHART_W + o.margin[1] + o.margin[3], h: CHART_H + o.margin[0] + o.margin[2] + (o.source.trim() ? SOURCE_H : 0) });

type Props = {
  kind: ChartType;
  labels: string[];
  /** 한 계열(막대·선·원형 등) — series를 주면 무시 */
  values?: number[];
  series?: Series[];
  errors?: number[];
  title: string;
  valueName: string;
  bg: string;
  otherLabel?: string;
  opts?: ChartOpts;
  /** 제목 자리를 잘라 낸 미리보기(마이페이지 카드 · 차트 목록) */
  crop?: boolean;
  /** 움직임 없이(차트 목록 미리보기 여러 장) */
  still?: boolean;
} & Partial<Omit<PlusData, "labels" | "series" | "valueName">>;

export const DataChart = forwardRef<SVGSVGElement, Props>(function DataChart(
  { kind, labels: rawLabels, values = [], series: rawSeries, errors, title, valueName, bg, otherLabel = w.other, opts = DEFAULT_OPTS, crop = false, still = false, ...more },
  ref,
) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `dc${uid}${n}`;
  const oIn = opts;
  const series: Series[] = rawSeries && rawSeries.length ? rawSeries : [{ name: valueName, values }];
  // 12/04 새 16종: 이름이 곧 연결 키(생키 출발 · 도착, 국가 이름)라 줄이지 않아요
  const plus = isPlus(kind);
  const labels = plus ? rawLabels : shortenLabels(rawLabels);
  // QA C-15: 자동이면 여기서 가로 · 대각선을 정해 아래 여백 · 라벨이 같은 방향을 쓰게 해요(범례 자리 · 눈금 폭은 어림)
  const o = oIn.xDir === "auto" ? { ...oIn, xDir: resolveXDir(labels, W - PAD_X * 2 - 70 - (oIn.legend && oIn.legendPos === "right" ? 292 : 0) - (kind === "pareto" ? 64 : 0), kind === "line" || kind === "area" || kind === "stackArea", oIn) } : oIn;
  const round = kind === "pie" || kind === "donut";
  const colors = seriesColors(o, Math.max(series.length, 1));
  const base = colors[0];
  const size = chartSize(o);
  const anim = (cls: string) => (still ? undefined : cls);

  /* ── 머리(제목 · 중제목) ── */
  // 12/03 사용자: 차트 판 위 여백이 아래보다 길어 보여 좁혔어요 — 제목 글자 윗면이 위에서 EDGE_TOP만큼(아래 가로축 이름 밑 여백과 비슷하게)
  const titleY = EDGE_TOP + Math.round(o.titleSize * 0.8);
  const hasSub = !!o.subtitle.trim();
  const subY = (o.showTitle ? titleY + 14 : 40) + o.subSize;
  const headBottom = hasSub ? subY : o.showTitle ? titleY : 24;
  const ax = (a: Align) => (a === "left" ? PAD_X : a === "right" ? W - PAD_X : W / 2);
  const anchor = (a: Align) => (a === "left" ? "start" : a === "right" ? "end" : "middle");

  /* ── 범례 항목 ── */
  const legendItems: Legend[] = (() => {
    if (round) return [];
    if (kind === "waterfall")
      return [
        { name: w.inc, color: base },
        { name: w.dec, color: "var(--color-grey-400)" },
        { name: w.total, color: TOTAL },
      ];
    if (kind === "pareto") return [{ name: series[0].name, color: base }, { name: w.cum, color: STRONG, line: true }];
    if (kind === "errorBar") return [{ name: series[0].name, color: base }, { name: w.err, color: STRONG, line: true }];
    if (isScaleKind(kind) || ownLegend(kind) || noLegend(kind)) return [];
    if (kind === "bubble") return more.sizeName ? [{ name: `${w.size} · ${more.sizeName}`, color: base, size: true }] : [];
    if (kind === "treemap") {
      const gs = [...new Set((more.groups ?? []).map((g) => (g ?? "").trim()))].filter(Boolean);
      return gs.map((name, i) => ({ name, color: o.palette === "multi" ? (i === 0 ? base : toned(chartVar(o.color + i), o.tone)) : gs.length <= 1 ? base : mix(base, 58 * Math.pow(i / (gs.length - 1), 0.85), "var(--color-chart-tint)") }));
    }
    return series.map((s, i) => ({ name: s.name, color: colors[i] }));
  })();
  const ls = o.legendSize;
  const pillH = Math.round(ls * 2.4);
  const pillW = (l: Legend) => Math.min(300, pillWidth(l, pillH, ls));
  // 12/04: 히트맵 · 상관 · 지도는 색 단계 범례(그라데이션 알약 하나, 오른쪽 범례 자리 없음)
  const scaleKind = isScaleKind(kind);
  const showLegend = o.legend && !round && (legendItems.length > 0 || (scaleKind && o.legendPos !== "right"));
  const rowW = scaleKind ? SCALE_W : legendItems.reduce((n, l) => n + pillW(l) + LEGEND_GAP, -LEGEND_GAP); // 제목 줄에 들어가는지 판단용
  const titleW = o.showTitle ? tw(title, o.titleSize) : 0;
  // 위 범례: 제목이 왼쪽이고 자리가 있으면 제목 줄 오른쪽에(기존 모양), 아니면 제목 아래 줄에
  // 메모 228·229·232: 제목을 숨기면(미리보기 카드) 제목 줄이 없으니 범례를 따로 한 줄로 두고 그림 칸을 그만큼 내려요 — 막대 숫자·끝값 알약과 안 겹치게
  const inlineTop = showLegend && o.showTitle && o.legendPos === "top" && o.titleAlign === "left" && !hasSub && rowW + titleW + 40 <= W - PAD_X * 2;
  const legendRowTop = showLegend && o.legendPos === "top" && !inlineTop;
  const legendBottom = showLegend && o.legendPos === "bottom";
  const legendRight = showLegend && o.legendPos === "right";
  const colW = legendRight ? Math.min(260, Math.max(...legendItems.map(pillW))) : 0;
  const rowLines = legendRowTop || legendBottom ? (scaleKind ? 1 : legendLines(legendItems, pillW).length) : 0;
  const rowsH = rowLines * pillH + Math.max(0, rowLines - 1) * LEGEND_GAP;

  /* ── 그림 칸 ── */
  const xExtra = o.xDir === "diag" ? 44 : o.xDir === "v" ? 76 : 0;
  const top = headBottom + (legendRowTop ? rowsH + 28 : 0) + 78;
  const bot = H - 72 - xExtra - (legendBottom ? rowsH + 20 : 0);
  const pareto = kind === "pareto";

  /* ── 데이터 정리 ── */
  const n = labels.length;
  const nonneg = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
  const stacked = kind === "stackBar" || kind === "stack100" || kind === "stackArea";
  const pct = kind === "stack100";
  const sums = labels.map((_, i) => series.reduce((s, se) => s + nonneg(se.values[i]), 0));
  // QA C-03: 누적 막대는 음수 조각을 0 아래로 쌓아요(100% 누적 · 누적 영역은 음수 열을 고를 수 없어요)
  const signedStack = kind === "stackBar";
  const negSums = labels.map((_, i) => series.reduce((s, se) => s + (Number.isFinite(se.values[i]) && se.values[i] < 0 ? se.values[i] : 0), 0));
  const nets = labels.map((_, i) => series.reduce((s, se) => s + (Number.isFinite(se.values[i]) ? se.values[i] : 0), 0));
  const stackVal = (si: number, i: number) => (signedStack ? (Number.isFinite(series[si].values[i]) ? series[si].values[i] : 0) : pct ? (sums[i] ? (nonneg(series[si].values[i]) / sums[i]) * 100 : 0) : nonneg(series[si].values[i]));
  let lo = 0;
  let hi = 0;
  const run: number[] = [];
  if (kind === "waterfall") {
    let acc = 0;
    for (const v of series[0].values) {
      const prev = acc;
      acc += v;
      run.push(acc);
      lo = Math.min(lo, prev, acc);
      hi = Math.max(hi, prev, acc);
    }
  } else if (stacked) {
    hi = pct ? 100 : Math.max(0, ...sums);
    if (signedStack) lo = Math.min(0, ...negSums);
  }
  else if (!round) {
    const all = series.flatMap((s) => s.values).filter(Number.isFinite);
    lo = Math.min(0, ...all);
    hi = Math.max(0, ...all);
    // 오차 선 아래 끝도 그림 칸 안에(12/03 QA: 값 − 오차가 0 아래면 선이 가로축 이름까지 내려왔어요)
    if (kind === "errorBar" && errors)
      series[0].values.forEach((v, i) => {
        const e = Math.abs(errors[i] || 0);
        hi = Math.max(hi, v + e);
        lo = Math.min(lo, v - e);
      });
  }
  const sc = scale(lo, hi, top, bot, pct ? [0, 25, 50, 75, 100] : undefined);
  const tickText = (t: number) => (pct ? `${t}%` : fmt(t));
  const tickW = o.ticks && !round ? Math.max(40, ...sc.ticks.map((t) => tw(tickText(t), o.axisSize))) + 16 : 0;
  const box: Box = {
    left: PAD_X + tickW,
    right: W - PAD_X - (legendRight ? colW + 32 : 0) - (pareto ? 64 : 0),
    top,
    bot,
  };

  // 잘라 낸 미리보기: 제목 자리만 잘라요(범례 줄이 있으면 범례는 남겨요)
  const cropY = crop ? Math.max(0, Math.min(100, legendRowTop ? headBottom + 12 : top - 84)) : 0;
  // 예전에 저장한 'Pretendard' 같은 목록에 없는 이름은 기본 글꼴로 그려요
  const fontFamily = (CHART_FONTS.find((fo) => fo.label === o.font) ?? CHART_FONTS[0]).stack;
  const [mt, , , ml] = o.margin;

  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={crop ? `${-ml} ${cropY - mt} ${W} ${H - cropY}` : `${-ml} ${-mt} ${size.w} ${size.h}`}
      className="block h-auto w-full"
      data-paper
      role="img"
      aria-labelledby={id("name")}
      fontFamily={fontFamily}
    >
      {/* 차트 이름은 aria-label 대신 desc에: Clarity는 aria-label을 가리지 않아요 */}
      <desc id={id("name")} data-clarity-mask="True">{title || valueName}</desc>
      <defs>
        {colors.map((c, i) => (
          <linearGradient key={i} id={id(`g${i}`)} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.34} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
        {/* 메모 257: 누적 막대 조각 · 누적 면적도 같은 '위 옅게 → 아래 진하게'(조각이 짧아 띠처럼 보이지 않게 조금 부드럽게) */}
        {colors.map((c, i) => (
          <linearGradient key={`s${i}`} id={id(`s${i}`)} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.62} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
        {colors.map((c, i) => (
          <linearGradient key={`a${i}`} id={id(`a${i}`)} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.95} />
            <stop offset="1" stopColor={c} stopOpacity={0.5} />
          </linearGradient>
        ))}
        <linearGradient id={id("base")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-grey-200)" stopOpacity={0.4} />
          <stop offset="1" stopColor="var(--color-grey-200)" />
        </linearGradient>
        <linearGradient id={id("dec")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-grey-400)" stopOpacity={0.5} />
          <stop offset="1" stopColor="var(--color-grey-400)" />
        </linearGradient>
        <linearGradient id={id("tot")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={TOTAL} stopOpacity={0.55} />
          <stop offset="1" stopColor={TOTAL} />
        </linearGradient>
        <linearGradient id={id("area")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={base} stopOpacity={kind === "area" ? 0.46 : 0.3} />
          <stop offset="1" stopColor={base} stopOpacity={kind === "area" ? 0.06 : 0} />
        </linearGradient>
        <linearGradient id={id("stroke")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={base} stopOpacity={0.45} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
      </defs>
      <rect x={-ml} y={-mt} width={size.w} height={size.h} fill={bg} />

      {o.showTitle && (
        <text x={ax(o.titleAlign)} y={titleY} fontSize={o.titleSize} fontWeight={o.titleBold ? 700 : 400} textAnchor={anchor(o.titleAlign)} fill={INK}>
          {fit(title, o.titleSize, W - PAD_X * 2 - (inlineTop ? rowW + 40 : 0))}
        </text>
      )}
      {hasSub && (
        <text x={ax(o.subAlign)} y={subY} fontSize={o.subSize} fontWeight={o.subBold ? 700 : 400} textAnchor={anchor(o.subAlign)} fill={MUTED}>
          {fit(o.subtitle, o.subSize, W - PAD_X * 2)}
        </text>
      )}

      {/* 범례(막대·선 계열) */}
      {showLegend && !scaleKind && (inlineTop || legendRowTop || legendBottom) && (
        <LegendRow
          items={legendItems}
          y={inlineTop ? titleY - o.titleSize * 0.36 : legendRowTop ? headBottom + 24 + pillH / 2 : H - 28 - pillH / 2}
          align={inlineTop ? "right" : legendBottom ? "center" : o.titleAlign === "left" ? "left" : o.titleAlign === "right" ? "right" : "center"}
          pillH={pillH}
          pillW={pillW}
          size={ls}
          up={legendBottom}
        />
      )}
      {legendRight && <LegendCol items={legendItems} x={W - PAD_X - colW} cy={(top + bot) / 2} pillH={pillH} pillW={() => colW} size={ls} />}

      {!round && !plus && o.axisTitle && (
        <text x={box.left} y={top - 34} fontSize={o.axisSize} fill={MUTED}>
          {fit(pct ? `${series.map((s) => s.name).join(" · ")} (%)` : stacked || series.length > 1 ? series.map((s) => s.name).join(" · ") : series[0].name, o.axisSize, box.right - box.left)}
        </text>
      )}

      {/* 축 */}
      {!round && !plus && <Axis sc={sc} box={box} o={o} text={tickText} />}
      {!round && !plus && <XLabels labels={kind === "waterfall" ? [...labels, w.total] : labels} keepLast={kind === "waterfall"} box={box} o={o} line={kind === "line" || kind === "area" || kind === "stackArea"} strongIdx={kind === "bar" ? highlightIndex(series[0].values, o) : -1} />}

      {pareto && <ParetoLine part="guide" values={series[0].values} box={box} o={o} anim={anim} />}
      {(kind === "bar" || kind === "errorBar" || kind === "pareto") && (
        <SingleBars values={series[0].values} errors={kind === "errorBar" ? errors : undefined} sc={sc} box={box} o={o} gid={id("g0")} baseId={id("base")} color={base} highlight={kind === "bar"} anim={anim} bg={bg} />
      )}
      {pareto && <ParetoLine part="line" values={series[0].values} box={box} o={o} anim={anim} />}
      {kind === "groupBar" && <GroupBars series={series} sc={sc} box={box} o={o} colors={colors} id={id} anim={anim} bg={bg} />}
      {(kind === "stackBar" || kind === "stack100") && <StackBars series={series} n={n} val={stackVal} sums={sums} nets={nets} pct={pct} sc={sc} box={box} o={o} colors={colors} bg={bg} anim={anim} id={id} />}
      {kind === "waterfall" && <Waterfall values={series[0].values} run={run} sc={sc} box={box} o={o} gid={id("g0")} decId={id("dec")} totId={id("tot")} anim={anim} bg={bg} />}
      {(kind === "line" || kind === "area") && <Line values={series[0].values} sc={sc} box={box} o={o} color={base} areaId={id("area")} strokeId={id("stroke")} anim={anim} legendTop={inlineTop ? titleY - o.titleSize * 0.36 + pillH / 2 : 0} bg={bg} />}
      {kind === "stackArea" && <StackArea series={series} n={n} val={stackVal} sc={sc} box={box} o={o} colors={colors} bg={bg} anim={anim} id={id} />}
      {round && (
        <Pie
          labels={labels}
          values={series[0].values}
          otherLabel={otherLabel}
          o={o}
          donut={kind === "donut"}
          top={headBottom + 36}
          bot={H - 36}
          pillH={pillH}
          anim={anim}
          id={id}
          bg={bg}
        />
      )}
      {/* 12/04 새 16종(DataChartPlus) — 같은 머리 · 범례 · 그림 칸에 그려요 */}
      {plus && (
        <PlusChart
          kind={kind}
          labels={labels}
          series={series}
          valueName={valueName}
          {...more}
          o={o}
          bg={bg}
          id={id}
          anim={anim}
          area={{ left: PAD_X, right: W - PAD_X - (legendRight ? colW + 32 : 0), top, bot }}
          base={base}
          colors={colors}
          headBottom={headBottom}
          otherLabel={otherLabel}
          scaleAt={
            showLegend && scaleKind && (inlineTop || legendRowTop || legendBottom)
              ? {
                  y: inlineTop ? titleY - o.titleSize * 0.36 : legendRowTop ? headBottom + 24 + pillH / 2 : H - 28 - pillH / 2,
                  align: inlineTop ? "right" : legendBottom ? "center" : o.titleAlign === "left" ? "left" : o.titleAlign === "right" ? "right" : "center",
                  pillH,
                }
              : undefined
          }
        />
      )}

      {o.source.trim() && (
        <text x={PAD_X} y={H + 24} fontSize={18} fill={MUTED}>
          {fit(o.source.trim(), 18, W - PAD_X * 2)}
        </text>
      )}
    </svg>
  );
});

/* ── 막대(하나 · 오차 · 파레토) ── */
function SingleBars({
  values,
  errors,
  sc,
  box,
  o,
  gid,
  baseId,
  color,
  highlight,
  anim,
  bg,
}: {
  values: number[];
  errors?: number[];
  sc: ReturnType<typeof scale>;
  box: Box;
  o: ChartOpts;
  gid: string;
  baseId: string;
  color: string;
  highlight: boolean;
  anim: (c: string) => string | undefined;
  bg: string;
}) {
  const step = (box.right - box.left) / Math.max(values.length, 1);
  const bw = Math.max(4, Math.min(148, step * (o.barWidth / 100)));
  const hi = highlight ? highlightIndex(values, o) : -1;
  const valSize = Math.max(16, Math.min(46, bw * 0.36));
  return (
    <g>
      {values.map((v, i) => {
        const x = box.left + step * i + (step - bw) / 2;
        const neg = v < 0;
        const y0 = sc.y(0);
        const top = Math.min(sc.y(v), y0);
        const h = Math.max(Math.abs(sc.y(v) - y0), 6);
        const strong = !highlight || o.highlight === "none" || i === hi;
        const label = fmt(v);
        const vs = Math.min(valSize, (bw * 0.84) / Math.max(1, label.length * 0.58));
        const inside = h > vs * 2.1;
        const e = errors ? Math.abs(errors[i] || 0) : 0;
        const r = o.corner === "round" ? Math.min(20, bw * 0.28, h / 2) : 4;
        return (
          <g key={i}>
            {/* 막대 위쪽은 반투명이라 격자선이 비쳐 막대 앞에 그은 것처럼 보였어요(12/03 QA) → 배경색 판을 먼저 깔아 선을 가려요 */}
            <g className={anim("dc-bar")} style={{ animationDelay: `${i * 45}ms` }}>
              <path d={topRound(x, top, bw, h, r, neg)} fill={bg} />
              <path d={topRound(x, top, bw, h, r, neg)} fill={strong ? `url(#${gid})` : `url(#${baseId})`} />
            </g>
            {e > 0 && (
              <g stroke={STRONG} strokeWidth={3} strokeLinecap="round">
                <line x1={f(x + bw / 2)} x2={f(x + bw / 2)} y1={f(sc.y(v + e))} y2={f(sc.y(v - e))} />
                <line x1={f(x + bw / 2 - Math.min(14, bw * 0.2))} x2={f(x + bw / 2 + Math.min(14, bw * 0.2))} y1={f(sc.y(v + e))} y2={f(sc.y(v + e))} />
                <line x1={f(x + bw / 2 - Math.min(14, bw * 0.2))} x2={f(x + bw / 2 + Math.min(14, bw * 0.2))} y1={f(sc.y(v - e))} y2={f(sc.y(v - e))} />
              </g>
            )}
            {o.values && (
              <text
                x={f(x + bw / 2)}
                y={f(inside ? (neg ? top + vs * 1.3 : top + h - vs * 0.78) : neg ? top + h + vs + 8 : sc.y(v + e) - 16)}
                fontSize={vs}
                fontWeight={700}
                textAnchor="middle"
                fill={inside ? (strong ? ON : MUTED) : strong ? color : MUTED}
              >
                {label}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** 파레토: 누적 비율 선(오른쪽 0~100% 축) + 80% 점선 */
function ParetoLine({ values, box, o, anim, part }: { values: number[]; box: Box; o: ChartOpts; anim: (c: string) => string | undefined; part: "guide" | "line" }) {
  const total = values.reduce((s, v) => s + Math.max(0, v), 0) || 1;
  const step = (box.right - box.left) / Math.max(values.length, 1);
  const y = (p: number) => box.bot - (p / 100) * (box.bot - box.top);
  // 누적합을 먼저 계산해요
  const sums: number[] = [];
  for (const v of values) sums.push((sums.length ? sums[sums.length - 1] : 0) + Math.max(0, v));
  const pts = values.map((_, i) => [box.left + step * i + step / 2, y((sums[i] / total) * 100)] as [number, number]);
  const ink = STRONG;
  const d = `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")}`;
  // 12/03 QA: 80% 점선이 막대 앞을 가로질렀어요 → 점선 · 오른쪽 눈금(guide)은 막대보다 먼저 그려요
  if (part === "guide")
    return (
      <g>
        <line x1={box.left} x2={box.right} y1={f(y(80))} y2={f(y(80))} stroke="var(--color-grey-200)" strokeWidth={2} strokeDasharray="6 8" />
        {[0, 50, 80, 100].map((p) => (
          <text key={p} x={box.right + 16} y={f(y(p) + o.axisSize * 0.32)} fontSize={o.axisSize * 0.85} fill="var(--color-chart-faint)">
            {p}%
          </text>
        ))}
      </g>
    );
  return (
    <g>
      <path className={anim("dc-draw")} pathLength={1} d={d} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={f(p[0])} cy={f(p[1])} r={8} fill="var(--color-bg-primary)" stroke={ink} strokeWidth={4} />
      ))}
    </g>
  );
}

/* ── 그룹 막대 ── */
function GroupBars({ series, sc, box, o, colors, id, anim, bg }: { series: Series[]; sc: ReturnType<typeof scale>; box: Box; o: ChartOpts; colors: string[]; id: (n: string) => string; anim: (c: string) => string | undefined; bg: string }) {
  const n = series[0]?.values.length ?? 0;
  const k = series.length;
  const step = (box.right - box.left) / Math.max(n, 1);
  const gw = step * (o.barWidth / 100);
  const gap = Math.min(8, gw * 0.06);
  const bw = Math.max(3, (gw - gap * (k - 1)) / k);
  const vs = Math.max(13, Math.min(20, bw * 0.42));
  return (
    <g>
      {Array.from({ length: n }, (_, i) =>
        series.map((s, si) => {
          const v = s.values[i] ?? 0;
          if (!Number.isFinite(v)) return null; // 빈 값은 막대를 그리지 않아요(QA C-01)
          const x = box.left + step * i + (step - gw) / 2 + si * (bw + gap);
          const y0 = sc.y(0);
          const top = Math.min(sc.y(v), y0);
          const h = Math.max(Math.abs(sc.y(v) - y0), 4);
          const r = o.corner === "round" ? Math.min(14, bw * 0.3, h / 2) : 3;
          const label = fmt(v);
          const showVal = o.values && tw(label, vs) <= bw + gap + 6;
          return (
            <g key={`${i}-${si}`}>
              <g className={anim("dc-bar")} style={{ animationDelay: `${i * 45 + si * 30}ms` }}>
                <path d={topRound(x, top, bw, h, r, v < 0)} fill={bg} />
                <path d={topRound(x, top, bw, h, r, v < 0)} fill={`url(#${id(`g${si}`)})`} />
              </g>
              {showVal && (
                <text x={f(x + bw / 2)} y={f(v < 0 ? top + h + vs + 6 : top - 10)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={LABEL}>
                  {label}
                </text>
              )}
            </g>
          );
        }),
      )}
      {colors.length === 0 && null}
    </g>
  );
}

/** QA C-16: 조각이 좁으면 라벨을 줄여서라도 넣어요(10px 밑으로는 숨김 → 0) */
const fitSize = (label: string, size: number, room: number) => {
  const need = tw(label, 1);
  if (need * size < room) return size;
  const small = Math.floor(room / need);
  return small >= 10 ? small : 0;
};

/* ── 누적 막대 · 100% 누적 ── */
function StackBars({
  series,
  n,
  val,
  sums,
  nets,
  pct,
  sc,
  box,
  o,
  bg,
  anim,
  id,
}: {
  series: Series[];
  n: number;
  val: (si: number, i: number) => number;
  sums: number[];
  nets: number[];
  pct: boolean;
  sc: ReturnType<typeof scale>;
  box: Box;
  o: ChartOpts;
  colors: string[];
  bg: string;
  anim: (c: string) => string | undefined;
  id: (n: string) => string;
}) {
  const step = (box.right - box.left) / Math.max(n, 1);
  const bw = Math.max(4, Math.min(148, step * (o.barWidth / 100)));
  const vs = Math.max(13, Math.min(22, bw * 0.3));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = box.left + step * i + (step - bw) / 2;
        let acc = 0;
        let neg = 0;
        const lastSi = series.map((_, si) => si).filter((si) => val(si, i) > 0).pop() ?? -1;
        return (
          <g key={i} className={anim("dc-bar")} style={{ animationDelay: `${i * 45}ms` }}>
            {series.map((_, si) => {
              const v = val(si, i);
              if (v === 0) return null;
              if (v < 0) {
                // 음수 조각: 0에서 아래로 쌓아요
                const top = sc.y(neg);
                neg += v;
                const h = Math.max(1, sc.y(neg) - top);
                const label = fmt(v);
                const light = lightIdx(o, si, series.length);
                return (
                  <g key={si}>
                    <path d={topRound(x, top, bw, h, 0)} fill={bg} />
                    <path d={topRound(x, top, bw, h, 0)} fill={`url(#${id(`s${si}`)})`} stroke={bg} strokeWidth={3} strokeLinejoin="round" />
                    {o.values && h > vs * 1.5 && fitSize(label, vs, bw - 8) > 0 && (
                      <text x={f(x + bw / 2)} y={f(top + h / 2 + fitSize(label, vs, bw - 8) * 0.36)} fontSize={fitSize(label, vs, bw - 8)} fontWeight={700} textAnchor="middle" fill={light ? ON_TINT : ON}>
                        {label}
                      </text>
                    )}
                  </g>
                );
              }
              const y1 = sc.y(acc);
              acc += v;
              const y2 = sc.y(acc);
              const h = Math.max(1, y1 - y2);
              const isTop = si === lastSi;
              const r = o.corner === "round" && isTop ? Math.min(16, bw * 0.24, h) : isTop ? 3 : 0;
              const label = pct ? `${Math.round(v)}%` : fmt(v);
              const light = lightIdx(o, si, series.length);
              const lv = fitSize(label, vs, bw - 8);
              const showVal = o.values && h > vs * 1.5 && lv > 0;
              return (
                <g key={si}>
                  <path d={topRound(x, y2, bw, h, r)} fill={bg} />
                  <path d={topRound(x, y2, bw, h, r)} fill={`url(#${id(`s${si}`)})`} stroke={bg} strokeWidth={3} strokeLinejoin="round" />
                  {showVal && (
                    <text x={f(x + bw / 2)} y={f(y2 + h / 2 + lv * 0.36)} fontSize={lv} fontWeight={700} textAnchor="middle" fill={light ? ON_TINT : ON}>
                      {label}
                    </text>
                  )}
                </g>
              );
            })}
            {!pct && o.values && (sums[i] > 0 || nets[i] !== 0) && (
              <text x={f(x + bw / 2)} y={f(sc.y(Math.max(sums[i], 0)) - 12)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={LABEL}>
                {fmt(nets[i])}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ── 폭포 ── */
function Waterfall({
  values,
  run,
  sc,
  box,
  o,
  gid,
  decId,
  totId,
  anim,
  bg,
}: {
  values: number[];
  run: number[];
  sc: ReturnType<typeof scale>;
  box: Box;
  o: ChartOpts;
  gid: string;
  decId: string;
  totId: string;
  anim: (c: string) => string | undefined;
  bg: string;
}) {
  const n = values.length + 1;
  const step = (box.right - box.left) / Math.max(n, 1);
  const bw = Math.max(4, Math.min(148, step * (o.barWidth / 100)));
  const vs = Math.max(14, Math.min(22, bw * 0.3));
  const total = run[run.length - 1] ?? 0;
  const bars = [
    ...values.map((v, i) => ({ from: i ? run[i - 1] : 0, to: run[i], v, kind: v >= 0 ? "inc" : "dec" })),
    { from: 0, to: total, v: total, kind: "tot" },
  ];
  // 12/05 QA: 막대가 많으면(60행) 숫자끼리 겹쳤어요 → 제 칸에 들어가는 숫자만 쓰고, 합계는 늘 쓰되 바로 앞 숫자와 닿으면 앞 숫자를 빼요
  const label = (b: (typeof bars)[number]) => (b.kind === "tot" ? fmt(b.v) : signed(b.v));
  const lw = bars.map((b) => textW(label(b), vs, true));
  const show = bars.map((b, i) => (b.kind === "tot" ? true : lw[i] + 6 <= step && !(i === bars.length - 2 && lw[i] / 2 + lw[i + 1] / 2 + 6 > step)));
  return (
    <g>
      {bars.map((b, i) => {
        const x = box.left + step * i + (step - bw) / 2;
        const top = Math.min(sc.y(b.from), sc.y(b.to));
        const h = Math.max(Math.abs(sc.y(b.from) - sc.y(b.to)), 4);
        const r = o.corner === "round" ? Math.min(12, bw * 0.2, h / 2) : 3;
        const fill = b.kind === "inc" ? `url(#${gid})` : b.kind === "dec" ? `url(#${decId})` : `url(#${totId})`;
        const next = bars[i + 1];
        return (
          <g key={i}>
            <g className={anim("dc-bar")} style={{ animationDelay: `${i * 50}ms` }}>
              <rect x={f(x)} y={f(top)} width={f(bw)} height={f(h)} rx={f(r)} fill={bg} />
              <rect x={f(x)} y={f(top)} width={f(bw)} height={f(h)} rx={f(r)} fill={fill} />
            </g>
            {next && b.kind !== "tot" && (
              <line x1={f(x + bw)} x2={f(x + step)} y1={f(sc.y(b.to))} y2={f(sc.y(b.to))} stroke="var(--color-grey-200)" strokeWidth={2} strokeDasharray="4 6" />
            )}
            {o.values && show[i] && (
              <text x={f(x + bw / 2)} y={f(top - 12)} fontSize={vs} fontWeight={700} textAnchor="middle" fill={b.kind === "tot" ? INK : LABEL}>
                {label(b)}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ── 선 · 면적 ── */
function Line({
  values,
  sc,
  box,
  o,
  color,
  areaId,
  strokeId,
  anim,
  legendTop,
  bg,
}: {
  values: number[];
  sc: ReturnType<typeof scale>;
  box: Box;
  o: ChartOpts;
  color: string;
  areaId: string;
  strokeId: string;
  anim: (c: string) => string | undefined;
  legendTop: number;
  bg: string;
}) {
  const left = box.left + 24;
  const right = box.right - 16;
  const step = values.length > 1 ? (right - left) / (values.length - 1) : 0;
  const all = values.map((v, i) => [left + step * i, sc.y(v)] as [number, number]);
  // QA C-09: 빈 값(NaN)에서 선을 끊어 구간별로 그려요
  const segs: [number, number][][] = [];
  values.forEach((v, i) => {
    if (!Number.isFinite(v)) return void (i > 0 && Number.isFinite(values[i - 1]) && segs.push([]));
    if (!segs.length || i === 0 || !Number.isFinite(values[i - 1])) segs.push([]);
    segs[segs.length - 1].push(all[i]);
  });
  const parts = segs.filter((s) => s.length > 0);
  const pathOf = (p: [number, number][]) => (o.curve === "smooth" && p.length > 1 ? smoothPath(p) : `M${p.map((q) => `${f(q[0])} ${f(q[1])}`).join(" L")}`);
  const d = parts.map(pathOf).join(" ");
  const pts = all.filter((_, i) => Number.isFinite(values[i]));
  const last = pts[pts.length - 1];
  if (!last) return null;
  const base = sc.y(Math.max(sc.ticks[0], Math.min(0, sc.ticks[sc.ticks.length - 1])));
  const val = fmt(values.filter(Number.isFinite).pop() as number);
  // 끝값 알약: 오른쪽 끝을 넘지 않게, 위 범례와 겹치면 아래로
  const pillW = Math.max(52, val.length * 12 + 24);
  const pillX = Math.min(last[0], W - PAD_X - pillW / 2);
  const pillY = Math.max(last[1] - 46, legendTop ? legendTop + 31 : 0);
  return (
    <g>
      {/* 면 아래 배경색 판: 격자선이 반투명 면을 지나 선 앞에 보이지 않게(12/03 QA) */}
      {parts.filter((p) => p.length > 1).map((p, i) => (
        <g key={i}>
          <path d={`${pathOf(p)} L${f(p[p.length - 1][0])} ${f(base)} L${f(p[0][0])} ${f(base)} Z`} fill={bg} />
          <path className={anim("dc-fade")} d={`${pathOf(p)} L${f(p[p.length - 1][0])} ${f(base)} L${f(p[0][0])} ${f(base)} Z`} fill={`url(#${areaId})`} />
        </g>
      ))}
      <path className={anim("dc-draw")} pathLength={1} d={d} fill="none" stroke={`url(#${strokeId})`} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      {parts.filter((p) => p.length === 1 && p[0] !== last).map((p, i) => <circle key={`s${i}`} cx={f(p[0][0])} cy={f(p[0][1])} r={8} fill={color} />)}
      {o.points && pts.slice(0, -1).map((p, i) => <circle key={i} cx={f(p[0])} cy={f(p[1])} r={8} fill="var(--color-bg-primary)" stroke={color} strokeWidth={4} />)}
      <circle cx={f(last[0])} cy={f(last[1])} r={24} fill={color} opacity={0.14} />
      <circle cx={f(last[0])} cy={f(last[1])} r={11} fill={color} />
      {o.values && (
        <g transform={`translate(${f(pillX)} ${f(pillY)})`}>
          <rect x={-pillW / 2} y={-17} width={pillW} height={34} rx={17} fill={color} />
          <text x={0} y={7} fontSize={19} fontWeight={700} textAnchor="middle" fill={ON}>
            {val}
          </text>
        </g>
      )}
    </g>
  );
}

/* ── 누적 면적 ── */
function StackArea({
  series,
  n,
  val,
  sc,
  box,
  o,
  colors,
  bg,
  anim,
  id,
}: {
  series: Series[];
  n: number;
  val: (si: number, i: number) => number;
  sc: ReturnType<typeof scale>;
  box: Box;
  o: ChartOpts;
  colors: string[];
  bg: string;
  anim: (c: string) => string | undefined;
  id: (n: string) => string;
}) {
  const left = box.left + 24;
  const right = box.right - 16;
  const step = n > 1 ? (right - left) / (n - 1) : 0;
  const acc = Array.from({ length: n }, () => 0);
  const layers = series.map((_, si) => {
    const lower = acc.map((a, i) => [left + step * i, sc.y(a)] as [number, number]);
    for (let i = 0; i < n; i++) acc[i] += val(si, i);
    const upper = acc.map((a, i) => [left + step * i, sc.y(a)] as [number, number]);
    return { lower, upper };
  });
  const path = (pts: [number, number][]) => (o.curve === "smooth" ? smoothPath(pts) : `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")}`);
  if (n < 1) return null;
  return (
    <g>
      {/* 12/05 QA: 행이 하나면 면을 그릴 수 없어 빈 판 + 경로 오류였어요 → 선 · 면적 차트의 점 하나처럼 층마다 점 */}
      {n === 1 &&
        layers.map((l, si) => (
          <g key={si} className={anim("dc-fade")} style={{ animationDelay: `${si * 80}ms` }}>
            <circle cx={f(l.upper[0][0])} cy={f(l.upper[0][1])} r={11} fill={colors[si]} stroke={bg} strokeWidth={3} />
          </g>
        ))}
      {n > 1 && layers.map((l, si) => {
        const up = path(l.upper);
        const down = path([...l.lower].reverse()).replace(/^M/, "L");
        return (
          <g key={si} className={anim("dc-fade")} style={{ animationDelay: `${si * 80}ms` }}>
            <path d={`${up} ${down} Z`} fill={bg} />
            <path d={`${up} ${down} Z`} fill={`url(#${id(`a${si}`)})`} />
            <path d={up} fill="none" stroke={bg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      })}
      {o.values && n > 0 && (
        <g>
          {(() => {
            const total = acc[n - 1];
            const x = left + step * (n - 1);
            const y = sc.y(total);
            const val = fmt(total);
            const pillW = Math.max(52, val.length * 12 + 24);
            const px = Math.min(x, W - PAD_X - pillW / 2);
            return (
              <g transform={`translate(${f(px)} ${f(y - 34)})`}>
                <rect x={-pillW / 2} y={-17} width={pillW} height={34} rx={17} fill={colors[0]} />
                <text x={0} y={7} fontSize={19} fontWeight={700} textAnchor="middle" fill={ON}>
                  {val}
                </text>
              </g>
            );
          })()}
        </g>
      )}
    </g>
  );
}

/* ── 원형 · 도넛 ── */
const TIERS = [1, 0.85, 0.7, 0.56, 0.44, 0.34, 0.26, 0.2];
function Pie({
  labels,
  values,
  otherLabel,
  o,
  donut,
  top,
  bot,
  pillH,
  anim,
  id,
  bg,
}: {
  labels: string[];
  values: number[];
  otherLabel: string;
  o: ChartOpts;
  donut: boolean;
  top: number;
  bot: number;
  pillH: number;
  anim: (c: string) => string | undefined;
  id: (n: string) => string;
  bg: string;
}) {
  const items = labels.map((l, i) => ({ l, v: values[i] })).filter((d) => d.v > 0);
  const sorted = o.groupRest ? [...items].sort((a, b) => b.v - a.v) : items;
  // 묶일 항목이 하나뿐이면 '기타'로 묶지 않고 그대로 보여 줘요(12/02 QA: 6개 중 1개만 '기타'가 되던 문제)
  const cap = o.groupRest ? 5 : 8;
  const keep = sorted.length - cap === 1 ? cap + 1 : cap;
  const list = sorted.slice(0, keep);
  const rest = sorted.slice(keep).reduce((n, d) => n + d.v, 0);
  if (rest > 0) list.push({ l: otherLabel, v: rest });
  const total = list.reduce((n, d) => n + d.v, 0) || 1;
  const isRest = (i: number) => i === list.length - 1 && rest > 0;
  const multi = o.palette === "multi";
  const base = toned(o.custom || chartVar(o.color), o.tone);
  const tone = (i: number) =>
    isRest(i) ? { color: "var(--color-chart-rest)", op: 1 } : multi ? { color: i === 0 ? base : toned(chartVar(o.color + i), o.tone), op: 1 } : { color: base, op: TIERS[i] ?? 0.2 };
  const ink = (i: number) => (isRest(i) || (!multi && (TIERS[i] ?? 0.2) < 0.5) ? INK : ON);
  const side = o.legend && o.legendPos === "right";
  // 12/03 사용자: 한 계열 색일 때 범례 점이 모두 같은 색이라 같은 항목처럼 보였어요 → 조각에 실제로 보이는 색(투명도만큼 배경과 섞은 색)으로
  const seen = (i: number) => {
    const t = tone(i);
    return t.op >= 1 ? t.color : mix(t.color, (1 - t.op * 0.88) * 100, bg);
  };
  // 반올림하면 합이 101%가 될 수 있어(QA #13) 가장 큰 나머지를 가진 조각부터 1씩 나눠 합을 100%로 맞춰요
  const pcts = (() => {
    const raw = list.map((d) => (d.v / total) * 100);
    const out = raw.map(Math.floor);
    let left = 100 - out.reduce((a, b) => a + b, 0);
    raw
      .map((v, i) => [v - Math.floor(v), i] as const)
      .sort((a, b) => b[0] - a[0])
      .forEach(([, i]) => {
        if (left > 0) {
          out[i]++;
          left--;
        }
      });
    // QA C-17: 합을 맞추느라 같은 값이 다른 %로 나오면 소수 첫째 자리로(같은 값은 늘 같은 라벨)
    const same = raw.some((v, i) => raw.some((w, j) => i !== j && v === w && out[i] !== out[j]));
    return same ? raw.map((v) => Math.round(v * 10) / 10) : out;
  })();
  const legend: Legend[] = list.map((d, i) => ({ name: d.l, color: seen(i), value: `${pcts[i]}%` }));
  const ls = o.legendSize;
  const pw = (l: Legend) => Math.min(280, pillWidth(l, pillH, ls));
  const lines = o.legend && !side ? legendLines(legend, pw).length : 0;
  const rowsH = lines * pillH + Math.max(0, lines - 1) * LEGEND_GAP;
  const t0 = top + (o.legend && o.legendPos === "top" ? rowsH + 24 : 0);
  const b0 = bot - (o.legend && o.legendPos === "bottom" ? rowsH + 24 : 0);
  // 12/03: 위 여백을 줄이며 원도 칸을 채우게 키웠어요(최대 200 → 232) — 원 아래 빈칸이 제목 위 여백보다 훨씬 길어 보이지 않게
  const r = Math.max(60, Math.min(232, (b0 - t0) / 2));
  const cx = side ? 64 + r + 40 : W / 2;
  const cy = (t0 + b0) / 2;
  const inner = donut ? r * 0.58 : 0;
  // 조각 경계각을 먼저 한 번에 계산해요(앞 조각 끝 = 다음 조각 시작)
  const edges = [-Math.PI / 2];
  for (const d of list) edges.push(edges[edges.length - 1] + (d.v / total) * Math.PI * 2);
  const rowH = Math.round(ls * 2.6) + LEGEND_GAP; // 메모 255: 알약 사이 틈 14
  const colX = cx + r + 64;
  const colW = Math.min(360, W - PAD_X - colX);
  const startY = cy - ((list.length - 1) * rowH) / 2;
  return (
    <g>
      <defs>
        {list.map((_, i) => (
          <linearGradient key={i} id={id(`p${i}`)} x1="0" x2="0.3" y1="0" y2="1">
            <stop offset="0" stopColor={tone(i).color} stopOpacity={tone(i).op} />
            <stop offset="1" stopColor={tone(i).color} stopOpacity={tone(i).op * 0.75} />
          </linearGradient>
        ))}
      </defs>
      {list.map((d, i) => {
        const a0 = edges[i];
        const a = edges[i + 1];
        const mid = (a0 + a) / 2;
        const lr = donut ? (r + inner) / 2 : r * 0.62;
        return (
          <g key={i} className={anim("dc-pop")} style={{ animationDelay: `${i * 60}ms`, transformOrigin: `${cx}px ${cy}px` }}>
            <path d={sector(cx, cy, r, a0, a, inner)} fill={`url(#${id(`p${i}`)})`} stroke={bg} strokeWidth={6} strokeLinejoin="round" />
            {o.values && d.v / total > 0.07 && (
              <text x={f(cx + lr * Math.cos(mid))} y={f(cy + lr * Math.sin(mid) + 10)} fontSize={d.v / total > 0.2 && !donut ? 30 : 24} fontWeight={700} textAnchor="middle" fill={ink(i)}>
                {pcts[i]}%
              </text>
            )}
          </g>
        );
      })}
      {donut && (
        <g>
          <text x={f(cx)} y={f(cy - 4)} fontSize={Math.max(26, Math.min(44, inner * 0.36))} fontWeight={700} textAnchor="middle" fill={INK}>
            {fmt(values.filter((v) => v > 0).reduce((s, v) => s + v, 0))}
          </text>
          <text x={f(cx)} y={f(cy + 30)} fontSize={20} textAnchor="middle" fill={MUTED}>
            {w.total}
          </text>
        </g>
      )}
      {o.legend && side &&
        legend.map((l, i) => (
          <Pill key={i} l={l} x={colX} y={startY + i * rowH} wd={colW} h={Math.round(ls * 2.6)} size={ls} />
        ))}
      {o.legend && !side && (
        <LegendRow items={legend} y={o.legendPos === "top" ? top + pillH / 2 : H - 28 - pillH / 2} align={o.legendPos === "top" ? o.titleAlign : "center"} pillH={pillH} pillW={pw} size={ls} up={o.legendPos === "bottom"} />
      )}
    </g>
  );
}
