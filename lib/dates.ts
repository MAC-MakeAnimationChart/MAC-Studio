import type { Dataset } from './csv'

export const DAY_MS = 86_400_000

// A calendar date in a cell: 2026-01-05, 2026/1/5, 2026.01.05, 2026. 1. 5. (what an Excel date becomes) or 2026년 1월 5일.
// Anything after the day (a time) is ignored. Returns the day as UTC milliseconds, so time zones and DST never shift it.
export function parseDate(text: string | undefined): number | null {
  const m = /^\s*(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/.exec(text ?? '')
  if (!m) return null
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const ms = Date.UTC(y, mo - 1, d)
  const back = new Date(ms)
  // 2026-02-31 would silently become March 3
  return back.getUTCFullYear() === y && back.getUTCMonth() === mo - 1 && back.getUTCDate() === d ? ms : null
}

// Columns where most filled cells are dates; a typo or two does not disqualify the column (the rows with a
// date that cannot be read are left out of the chart).
export function dateColumns(ds: Dataset): number[] {
  return ds.headers
    .map((_, i) => i)
    .filter((i) => {
      const cells = ds.rows.map((r) => r[i] ?? '').filter((c) => c.trim() !== '')
      return cells.length > 0 && cells.filter((c) => parseDate(c) !== null).length * 2 > cells.length
    })
}
