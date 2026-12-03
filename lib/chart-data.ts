import type { ChartSpec, RowSort } from './chart-spec'
import { toNumber, type Dataset } from './csv'
import { parseDate } from './dates'

// What a chart component actually draws: already cut down to the chosen rows, order and top N.
export type ChartData = {
  labels: string[]
  values: number[]
  errors: number[] // ± of each value from spec.errorCol (error bar charts); all 0 when there is none
  seriesName: string
  // charts with two number axes: the x value of each point, and its size (bubble); empty otherwise
  x: number[]
  xName: string
  sizes: number[]
  sizeName: string
  // gantt: the first and last day of each task as UTC milliseconds (see lib/dates.ts); empty otherwise
  starts: number[]
  ends: number[]
  // sankey: where each flow goes (the label is where it starts); empty otherwise
  targets: string[]
  // every value column as a series: the first is { seriesName, values } above, the rest come from
  // spec.extraCols (multi-series charts). Single-series charts can keep reading `values`.
  series: Series[]
  groups: string[] // the upper level of each item from spec.groupCol (treemap, sunburst); all '' when there is none
}

export type Series = { name: string; values: number[] }

export const OTHERS_LABEL = '기타'

type Item = { label: string; value: number; x: number; size: number; start: number; end: number; target: string; error: number; extras: number[]; group: string }

const byName = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' })

// Pipeline: pick rows (range or ticked) -> put in order -> keep the first N (and fold the rest into
// "기타" if asked). `allowSort` is false for charts where row order is the meaning (line charts).
// `fixedSort` is for charts that always use one order (pareto), whatever the user picked.
// Sorting by value uses the first series; "기타" sums each series on its own.
// With `observations` (distribution charts) rows without a number are left out and "show N" is ignored.
export function prepareData(ds: Dataset, spec: ChartSpec, allowSort: boolean, fixedSort?: RowSort, observations = false): ChartData {
  const sort = fixedSort ?? (allowSort ? spec.sort : 'none')
  let rows: string[][]
  if (spec.rowMode === 'manual') {
    const picked = [...new Set(spec.picked)].filter((n) => n >= 1 && n <= ds.rows.length).sort((a, b) => a - b)
    rows = picked.map((n) => ds.rows[n - 1])
  } else {
    const start = Math.max(1, spec.rowStart)
    const end = Math.min(ds.rows.length, spec.rowEnd ?? ds.rows.length)
    rows = ds.rows.slice(start - 1, Math.max(start - 1, end))
  }

  // a blank cell is a missing observation, not a 0
  if (observations) {
    // every column a chart draws must have a number, or the row is left out
    // (a chart with dates has no value column, it needs a date in both date columns instead)
    const dated = spec.startCol !== null && spec.endCol !== null
    const needed = [dated ? null : spec.valueCol, spec.xCol, spec.sizeCol, ...(spec.extraCols ?? [])].filter((c) => c !== null)
    rows = rows
      .filter((r) => needed.every((c) => (r[c] ?? '').trim() !== '' && Number.isFinite(Number(r[c].replace(/,/g, '')))))
      .filter((r) => !dated || (parseDate(r[spec.startCol!]) !== null && parseDate(r[spec.endCol!]) !== null))
  }

  // saved specs may name a column that no longer exists (or the value column twice)
  const extraCols = (spec.extraCols ?? []).filter((c, i, all) => c !== spec.valueCol && c >= 0 && c < ds.headers.length && all.indexOf(c) === i)

  let items: Item[] = rows.map((r) => ({
    label: r[spec.labelCol] ?? '',
    value: toNumber(r[spec.valueCol]),
    x: spec.xCol === null ? 0 : toNumber(r[spec.xCol]),
    size: spec.sizeCol === null ? 0 : toNumber(r[spec.sizeCol]),
    target: spec.targetCol === null ? '' : (r[spec.targetCol] ?? ''),
    start: spec.startCol === null ? 0 : (parseDate(r[spec.startCol]) ?? 0),
    end: spec.endCol === null ? 0 : (parseDate(r[spec.endCol]) ?? 0),
    error: spec.errorCol === null ? 0 : Math.abs(toNumber(r[spec.errorCol])),
    extras: extraCols.map((c) => toNumber(r[c])),
    group: spec.groupCol === null ? '' : (r[spec.groupCol] ?? '').trim(),
  }))

  // the same item name on several rows (individual records, not a summary table): combine them into one item, in order of first appearance
  if (!observations && spec.aggregate && spec.aggregate !== 'none') {
    const groups = new Map<string, Item[]>()
    for (const item of items) {
      const key = item.label.trim()
      groups.set(key, [...(groups.get(key) ?? []), item])
    }
    const combine = (nums: number[]) => (spec.aggregate === 'count' ? nums.length : spec.aggregate === 'mean' ? nums.reduce((s, v) => s + v, 0) / nums.length : nums.reduce((s, v) => s + v, 0))
    items = [...groups.values()].map((rows) => ({
      ...rows[0],
      value: combine(rows.map((r) => r.value)),
      extras: extraCols.map((_, k) => combine(rows.map((r) => r.extras[k]))),
      error: 0,
    }))
  }

  if (sort !== 'none') {
    const order: Record<Exclude<RowSort, 'none'>, (a: Item, b: Item) => number> = {
      valueDesc: (a, b) => b.value - a.value,
      valueAsc: (a, b) => a.value - b.value,
      nameAsc: (a, b) => byName.compare(a.label, b.label),
      nameDesc: (a, b) => byName.compare(b.label, a.label),
    }
    items = [...items].sort(order[sort])
  }

  const n = observations ? null : spec.topN
  if (n && n > 0 && n < items.length) {
    const kept = items.slice(0, n)
    const rest = items.slice(n)
    items =
      spec.groupOthers && rest.length
        ? [
            ...kept,
            {
              label: OTHERS_LABEL,
              value: rest.reduce((sum, i) => sum + i.value, 0),
              // "show N" is not offered on charts with an x or size column
              x: 0,
              size: 0,
              start: 0,
              end: 0,
              target: '',
              // a sum has no meaningful ± from the parts' errors, so "기타" gets no error bar
              error: 0,
              extras: extraCols.map((_, k) => rest.reduce((sum, i) => sum + i.extras[k], 0)),
              // the rest may span several groups, so "기타" becomes a group of its own
              group: spec.groupCol === null ? '' : OTHERS_LABEL,
            },
          ]
        : kept
  }

  const seriesName = ds.headers[spec.valueCol] ?? ''
  const values = items.map((i) => i.value)
  return {
    labels: items.map((i) => i.label),
    values,
    errors: items.map((i) => i.error),
    seriesName,
    x: spec.xCol === null ? [] : items.map((i) => i.x),
    xName: spec.xCol === null ? '' : (ds.headers[spec.xCol] ?? ''),
    sizes: spec.sizeCol === null ? [] : items.map((i) => i.size),
    sizeName: spec.sizeCol === null ? '' : (ds.headers[spec.sizeCol] ?? ''),
    targets: spec.targetCol === null ? [] : items.map((i) => i.target),
    starts: spec.startCol === null ? [] : items.map((i) => i.start),
    ends: spec.endCol === null ? [] : items.map((i) => i.end),
    series: [{ name: seriesName, values }, ...extraCols.map((c, k) => ({ name: ds.headers[c] ?? '', values: items.map((i) => i.extras[k]) }))],
    groups: items.map((i) => i.group),
  }
}
