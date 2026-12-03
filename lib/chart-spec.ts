import { DEFAULT_FONT } from './chart-fonts'
import { DEFAULT_BG, DEFAULT_COLOR } from './chart-palette'
import { numericColumns, type Dataset } from './csv'
import { dateColumns } from './dates'

export type Align = 'left' | 'center' | 'right'
export type TextStyle = { size: number; bold: boolean; align: Align }

// How the rows are put in order before "show N" cuts the list.
export type RowSort = 'none' | 'valueDesc' | 'valueAsc' | 'nameAsc' | 'nameDesc'
// What to do with rows that share the same item name: keep each row, or combine them into one item.
export type Aggregate = 'none' | 'sum' | 'mean' | 'count'
// Direction of the x-axis labels.
export type LabelDir = 'horizontal' | 'vertical' | 'diagonal'
// Extra space around the chart, in px. The canvas grows by this much on each side.
export type Margin = {
  top: number
  right: number
  bottom: number
  left: number
}

// Everything the user can set on one chart. Charts that don't use a field simply ignore it
// (see `supports` on each chart definition in components/charts).
// Sent to the backend with every saved chart (figureSchemaVersion). Raise it only when a change breaks
// how older saved specs are read, and convert old versions when loading.
export const FIGURE_SCHEMA_VERSION = 1

export type ChartSpec = {
  id: string
  type: string

  // data: which columns, which rows, how many
  labelCol: number
  valueCol: number // the first (or only) value column
  xCol: number | null // the x column of charts with two number axes (scatter, bubble); null on other charts
  sizeCol: number | null // the column that sets point size (bubble)
  startCol: number | null // first and last day of each task (gantt); null on other charts
  endCol: number | null
  targetCol: number | null // where each flow goes (sankey); null on other charts
  frame: number | null // the time point (row, from 0) a bar chart race shows; null = the last one
  raceBars: number // how many bars a bar chart race shows at a time
  pointLabels: boolean // write each point's name beside it (scatter, bubble)
  extraCols: number[] // more value columns after valueCol, one series each; only charts with supports.multiSeries use them
  errorCol: number | null // the ± column, error bar charts only; null = no error bars
  groupCol: number | null // the upper level each item belongs to (treemap, sunburst); null = items stand alone
  rowMode: 'range' | 'manual' // which rows are in play: a start..end range, or rows ticked one by one
  rowStart: number // 1-based, inclusive (range mode)
  rowEnd: number | null // 1-based, inclusive; null = through the last row (range mode)
  picked: number[] // 1-based row numbers (manual mode)
  sort: RowSort
  aggregate: Aggregate // combine rows with the same item name before sorting and "show N"
  topN: number | null // null = show everything; otherwise the first N after sorting
  groupOthers: boolean // fold the rest into "기타" when topN is on

  // text
  title: string
  titleStyle: TextStyle
  subtitle: string
  subtitleStyle: TextStyle
  footer: string // data source line at the bottom of the chart

  // look
  color: string
  bg: string
  barWidth: number // percent of each category's width, bar charts only
  barShade: number // -50 (darker) .. +50 (lighter), bar charts only
  binWidth: number | null // width of the value bins, histogram only; null = picked from the data
  smoothing: number // percent of the automatic smoothing of a density curve (density, violin)
  textSize: number // axis labels
  textBold: boolean
  legend: boolean
  legendSize: number
  legendBold: boolean
  xLabelDir: LabelDir // axis charts only
  margin: Margin
  font: string // id from lib/chart-fonts.ts
  sliceColors: Record<string, string> // category label -> color, for charts that color each category (pie)
  colorSeries: string // above 10 categories: 'mixed' or one palette hex shown dark to light
}

export const titleDefaults: TextStyle = {
  size: 16,
  bold: true,
  align: 'center',
}
export const marginDefaults: Margin = { top: 0, right: 0, bottom: 0, left: 0 }
export const subtitleDefaults: TextStyle = {
  size: 12,
  bold: false,
  align: 'center',
}

// Korean text, also when a unit follows it: "광고비(만원)".
const isKorean = (header: string) => /[가-힣]\s*(\([^)]*\))?$/.test(header)

// "월별 방문자" from the item column "월" and the value column "방문자"; "Visitors by Month" for
// non-Korean headers. The title follows the column choice until the user types their own.
// A histogram or density plot pools every row, so its title names only the value column: "점수 분포".
export function autoTitle(dataset: Dataset, labelCol: number, valueCol: number, type?: string) {
  const label = dataset.headers[labelCol]?.trim() ?? ''
  const value = dataset.headers[valueCol]?.trim() ?? ''
  if (type === '상관 행렬 그래프') return '상관 행렬'
  if (type === '세계 지도 단계구분도' && value) return isKorean(value) ? `국가별 ${value}` : `${value} by Country`
  if (type === '바 차트 레이스' && label) return isKorean(label) ? `${label}별 순위` : `Ranking by ${label}`
  if (type === '생키 다이어그램' && value) return isKorean(value) ? `${value} 흐름` : `Flow of ${value}`
  if (type === '간트 차트' && label) return isKorean(label) ? `${label}별 일정` : `Schedule by ${label}`
  if ((type === '히스토그램' || type === '밀도 그래프') && value) return isKorean(value) ? `${value} 분포` : `Distribution of ${value}`
  if (!label || !value) return value || label
  if (isKorean(label)) return `${label}별 ${value}`
  return `${value} by ${label}`
}

// A single series needs no legend (the title says what it is); pies and donuts list their slices,
// and charts with several series need it to tell them apart.
export const defaultLegend = (type: string, multiSeries = false) => multiSeries || type === '원형 차트' || type === '도넛 차트' || type === '버블 차트' || type === '세계 지도 단계구분도'

// One color per series from the 8-color palette, so more would repeat colors
export const MAX_SERIES = 8

// Series to start a multi-series chart with: every number column after the value one.
export const defaultExtraCols = (dataset: Dataset, valueCol: number, limit = MAX_SERIES) =>
  numericColumns(dataset)
    .filter((c) => c !== valueCol)
    .slice(0, limit - 1)

// Columns for a chart with an upper level (treemap, sunburst): with two text columns, as in "분류, 항목, 매출",
// the first is the group and the second the item. Otherwise there is no group.
export function defaultHierarchy(dataset: Dataset): { groupCol: number | null; labelCol: number } {
  const numCols = new Set(numericColumns(dataset))
  const textCols = dataset.headers.map((_, i) => i).filter((i) => !numCols.has(i))
  return textCols.length >= 2 ? { groupCol: textCols[0], labelCol: textCols[1] } : { groupCol: null, labelCol: 0 }
}

// Columns for a chart with two number axes, as in "제품, 광고비, 매출, 고객 수": x, then y, then the size.
export function defaultXY(dataset: Dataset, size: boolean) {
  const numCols = numericColumns(dataset)
  const xCol = numCols[0] ?? 1
  const valueCol = numCols[1] ?? xCol
  return { xCol, valueCol, sizeCol: size ? (numCols[2] ?? valueCol) : null }
}

// Columns for a chart with start and end dates, as in "작업, 시작, 종료": the first two date columns, and the first other column as the name.
export function defaultDates(dataset: Dataset) {
  const dates = dateColumns(dataset)
  const labelCol = dataset.headers.findIndex((_, i) => !dates.includes(i))
  return { startCol: dates[0] ?? null, endCol: dates[1] ?? dates[0] ?? null, labelCol: Math.max(labelCol, 0) }
}

// Columns for a chart of flows, as in "출발, 도착, 방문자": the first two text columns are where a flow starts and ends.
export function defaultFlow(dataset: Dataset) {
  const numCols = new Set(numericColumns(dataset))
  const textCols = dataset.headers.map((_, i) => i).filter((i) => !numCols.has(i))
  return { labelCol: textCols[0] ?? 0, targetCol: textCols[1] ?? null }
}

// `opts` is the chart's `supports`: multi-series charts start with every number column as a series,
// charts with an upper level start with it picked when the table has one.
export function createChartSpec(
  id: string,
  type: string,
  dataset: Dataset,
  opts: { multiSeries?: boolean; hierarchy?: boolean; xy?: boolean; sizeColumn?: boolean; maxSeries?: number; dates?: boolean; flow?: boolean } = {},
): ChartSpec {
  const numCols = numericColumns(dataset)
  const { xCol, valueCol, sizeCol } = opts.xy ? defaultXY(dataset, !!opts.sizeColumn) : { xCol: null, valueCol: numCols[0] ?? 1, sizeCol: null }
  const dates = opts.dates ? defaultDates(dataset) : null
  const flow = opts.flow ? defaultFlow(dataset) : null
  const { groupCol, labelCol } = opts.hierarchy ? defaultHierarchy(dataset) : { groupCol: null, labelCol: dates?.labelCol ?? flow?.labelCol ?? 0 }
  const multiSeries = !!opts.multiSeries
  return {
    id,
    type,
    labelCol,
    valueCol,
    xCol,
    sizeCol,
    startCol: dates?.startCol ?? null,
    endCol: dates?.endCol ?? null,
    targetCol: flow?.targetCol ?? null,
    frame: null,
    raceBars: 10,
    pointLabels: false,
    extraCols: multiSeries ? defaultExtraCols(dataset, valueCol, opts.maxSeries) : [],
    groupCol,
    // the number column after the value one, as in "평균, 오차"
    errorCol: numCols[1] ?? null,
    rowMode: 'range',
    rowStart: 1,
    rowEnd: null,
    picked: [],
    sort: 'none',
    aggregate: 'none',
    topN: null,
    groupOthers: false,
    title: autoTitle(dataset, xCol ?? labelCol, valueCol, type),
    titleStyle: { ...titleDefaults },
    subtitle: '',
    subtitleStyle: { ...subtitleDefaults },
    footer: '',
    color: DEFAULT_COLOR,
    bg: DEFAULT_BG,
    barWidth: 60,
    barShade: 0,
    binWidth: null,
    smoothing: 100,
    textSize: 11,
    textBold: false,
    legend: defaultLegend(type, multiSeries),
    legendSize: 12,
    legendBold: false,
    xLabelDir: 'horizontal',
    margin: { ...marginDefaults },
    font: DEFAULT_FONT,
    sliceColors: {},
    colorSeries: 'mixed',
  }
}

const LEGACY_THEME_COLORS = ['#2F66F5', '#55bb86', '#f1a56d', '#4aa3c8', '#c05ab0']

// Charts saved before an option existed (or with the old color `theme` index) get its default.
export function normalizeChart(raw: Partial<ChartSpec> & { id: string; type: string; theme?: number }): ChartSpec {
  const base = createChartSpec(raw.id, raw.type, {
    name: '',
    headers: [],
    rows: [],
  })
  // `topMode: 'top'` (N largest values) became "sort by value, then show N"
  const { theme, topMode, ...rest } = raw as typeof raw & { topMode?: string }
  const legacySort: RowSort | undefined = topMode === 'top' && !rest.sort ? 'valueDesc' : undefined
  return {
    ...base,
    ...rest,
    sort: rest.sort ?? legacySort ?? base.sort,
    margin: { ...marginDefaults, ...rest.margin },
    valueCol: rest.valueCol ?? 1,
    title: rest.title ?? '',
    color: rest.color ?? LEGACY_THEME_COLORS[theme ?? 0] ?? DEFAULT_COLOR,
    titleStyle: { ...titleDefaults, ...rest.titleStyle },
    subtitleStyle: { ...subtitleDefaults, ...rest.subtitleStyle },
  }
}
