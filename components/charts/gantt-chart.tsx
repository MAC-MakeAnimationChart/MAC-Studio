import { GanttChart as GanttIcon } from 'lucide-react'
import { inkFor, shade } from '@/lib/chart-palette'
import { DAY_MS } from '@/lib/dates'
import { ChartFrame, PLOT_H, SvgText, W, axisLabelHeight, frameLayout, textWidth, type Layout } from './frame'
import type { ChartComponentProps, ChartDefinition } from './types'

const RIGHT = 24
const MAX_NAME = 140
const MIN_ROW = 18
const MAX_ROW = 36
const MAX_TICKS = 9

type Tick = { at: number; label: string }

// Calendar steps from fine to coarse; the first one that gives few enough ticks is used.
const STEPS: { unit: 'day' | 'month' | 'year'; n: number }[] = [
  { unit: 'day', n: 1 },
  { unit: 'day', n: 2 },
  { unit: 'day', n: 7 },
  { unit: 'day', n: 14 },
  { unit: 'month', n: 1 },
  { unit: 'month', n: 2 },
  { unit: 'month', n: 3 },
  { unit: 'month', n: 6 },
  { unit: 'year', n: 1 },
  { unit: 'year', n: 2 },
  { unit: 'year', n: 5 },
  { unit: 'year', n: 10 },
  { unit: 'year', n: 20 },
  { unit: 'year', n: 50 },
]

function ticksFor(lo: number, hi: number, { unit, n }: (typeof STEPS)[number]): Tick[] {
  const out: Tick[] = []
  if (unit === 'day') {
    for (let t = lo; t <= hi; t += n * DAY_MS) {
      const d = new Date(t)
      out.push({ at: t, label: `${d.getUTCMonth() + 1}/${d.getUTCDate()}` })
    }
    return out
  }
  const first = new Date(lo)
  let year = first.getUTCFullYear()
  let month = unit === 'month' ? first.getUTCMonth() + (first.getUTCDate() > 1 ? 1 : 0) : first.getUTCDate() > 1 || first.getUTCMonth() > 0 ? 12 : 0
  if (unit === 'year') {
    year += month === 12 ? 1 : 0
    month = 0
    // line up on multiples of the step (2020, 2025, ...)
    year = Math.ceil(year / n) * n
  }
  for (let guard = 0; guard < 1000; guard++) {
    const t = Date.UTC(year, month, 1)
    if (t > hi) break
    if (t >= lo) out.push({ at: t, label: unit === 'year' ? String(year) : `${year}.${month + 1}` })
    if (unit === 'year') year += n
    else {
      month += n
      year += Math.floor(month / 12)
      month %= 12
    }
  }
  return out
}

function timeTicks(lo: number, hi: number) {
  let last: Tick[] = []
  for (const step of STEPS) {
    last = ticksFor(lo, hi, step)
    if (last.length <= MAX_TICKS) return last
  }
  return last
}

export function GanttChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const n = data.labels.length
  // an end date is the last day of the task, so the bar runs to the end of that day
  const tasks = data.labels.map((label, i) => ({ label, from: Math.min(data.starts[i], data.ends[i]), to: Math.max(data.starts[i], data.ends[i]) + DAY_MS }))
  let lo = Infinity
  let hi = -Infinity
  for (const t of tasks) [lo, hi] = [Math.min(lo, t.from), Math.max(hi, t.to)]
  if (!n) [lo, hi] = [0, DAY_MS]
  const ticks = timeTicks(lo, hi)

  const left = 12 + Math.min(MAX_NAME, Math.max(0, ...data.labels.map((l) => textWidth(l, spec.textSize)))) + 8
  const width = W - left - RIGHT
  const ch = Math.max(MIN_ROW, Math.min(MAX_ROW, PLOT_H / Math.max(n, 1)))
  const base = frameLayout(spec, { legendRow: false, axisLabels: false })
  // the rows set the height: many tasks make the chart taller
  const delta = Math.max(n, 1) * ch - PLOT_H
  const labelRoom = axisLabelHeight({ ...spec, xLabelDir: 'horizontal' })
  const extra = labelRoom - 14
  const layout: Layout = { ...base, H: base.H + delta + extra, plotBottom: base.plotBottom + delta, footerY: base.footerY === null ? null : base.footerY + delta + extra }
  const px = (t: number) => left + ((t - lo) / (hi - lo)) * width
  const bar = ch * (spec.barWidth / 100)
  const fill = shade(spec.color, spec.barShade)
  const rowStep = Math.max(1, Math.ceil((spec.textSize * 1.3) / ch))

  return (
    <ChartFrame spec={spec} layout={layout} ariaLabel={spec.title || '간트 차트'}>
      {ticks.map((t) => (
        <g key={t.at}>
          <line x1={px(t.at)} x2={px(t.at)} y1={layout.plotTop} y2={layout.plotBottom} stroke={ink.grid} />
          <SvgText x={px(t.at)} y={layout.plotBottom + spec.textSize + 6} size={spec.textSize} bold={spec.textBold} fill={ink.muted} anchor="middle" maxWidth={width / Math.max(ticks.length, 1)}>
            {t.label}
          </SvgText>
        </g>
      ))}
      {tasks.map((t, i) => {
        const y = layout.plotTop + i * ch
        return (
          <g key={i}>
            {i % rowStep === 0 && (
              <SvgText x={left - 8} y={y + ch / 2 + spec.textSize * 0.35} size={spec.textSize} bold={spec.textBold} fill={ink.text} anchor="end" maxWidth={MAX_NAME}>
                {t.label}
              </SvgText>
            )}
            <rect x={px(t.from)} y={y + (ch - bar) / 2} width={Math.max(2, px(t.to) - px(t.from))} height={bar} rx={Math.min(4, bar / 2)} fill={fill} />
          </g>
        )
      })}
    </ChartFrame>
  )
}

export const ganttChart: ChartDefinition = {
  type: '간트 차트',
  en: 'Gantt chart',
  desc: '작업 일정을 기간 막대로',
  icon: GanttIcon,
  tint: 'bg-[#FDF6E3]',
  // each row is one task, drawn in table order; start and end dates come from two date columns
  supports: { barWidth: true, sliceColors: false, axes: true, sortable: false, observations: 'points', dates: true, labelName: '작업 이름 열', noLegend: true, noLabelDir: true },
  Component: GanttChart,
}
