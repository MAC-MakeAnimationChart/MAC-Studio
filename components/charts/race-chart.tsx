import { BarChartHorizontal } from 'lucide-react'
import { seriesColors } from '@/lib/chart-colors'
import { inkFor } from '@/lib/chart-palette'
import { ChartFrame, W, frameLayout, textWidth } from './frame'
import type { ChartComponentProps, ChartDefinition } from './types'

const LEFT = 24
const MAX_NAME = 110
const VALUE_ROOM = 64
const MOVE = 'transform 0.5s linear, opacity 0.5s linear'

// The time point (row) the picture shows: spec.frame, or the last one. The options panel steps it to play the race.
export const raceFrame = (spec: { frame: number | null }, count: number) => Math.min(Math.max(spec.frame ?? count - 1, 0), Math.max(count - 1, 0))

// One picture of a bar chart race: every column is a competitor, the label column is the time, and the bars at the chosen time
// are ranked from the top. The scale is the same at every time, so a bar that grows really gets longer while playing.
export function RaceChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const { series, labels } = data
  const colors = seriesColors(spec, series.length)
  const layout = frameLayout(spec, { legendRow: false, axisLabels: false })
  const plotH = layout.plotBottom - layout.plotTop
  const f = raceFrame(spec, labels.length)
  const bars = Math.max(1, Math.min(spec.raceBars, series.length))
  const rowH = plotH / bars
  const barH = Math.max(2, (rowH * spec.barWidth) / 100)

  let hi = 0
  for (const s of series) for (const v of s.values) hi = Math.max(hi, v)
  const nameRoom = Math.min(MAX_NAME, Math.max(0, ...series.map((s) => textWidth(s.name, spec.textSize)))) + 8
  const x0 = LEFT + nameRoom
  const full = Math.max(1, W - x0 - 24 - VALUE_ROOM)

  // rank at this time: bigger first, the earlier column wins a tie
  const rank = series
    .map((s, k) => ({ k, v: Math.max(0, s.values[f] ?? 0) }))
    .sort((a, b) => b.v - a.v || a.k - b.k)
    .map((r, i) => ({ ...r, i }))
    .sort((a, b) => a.k - b.k)

  return (
    <ChartFrame spec={spec} layout={layout} ariaLabel={spec.title || '바 차트 레이스'}>
      <text x={W - 24} y={layout.plotBottom - 6} textAnchor="end" fontSize={Math.round(spec.textSize * 3)} fontWeight={700} fill={ink.muted} fillOpacity={0.45}>
        {labels[f] ?? ''}
      </text>
      {series.map((s, k) => {
        const { v, i } = rank[k]
        const shown = i < bars
        const w = hi > 0 ? (v / hi) * full : 0
        const y = layout.plotTop + Math.min(i, bars) * rowH
        return (
          <g key={k} style={{ transform: `translateY(${y}px)`, opacity: shown ? 1 : 0, transition: MOVE }}>
            <text
              x={x0 - 8}
              y={rowH / 2 + spec.textSize * 0.35}
              textAnchor="end"
              fontSize={spec.textSize}
              fontWeight={spec.textBold ? 700 : 400}
              fill={ink.text}
              textLength={textWidth(s.name, spec.textSize) > MAX_NAME ? MAX_NAME : undefined}
              lengthAdjust="spacingAndGlyphs"
            >
              {s.name}
            </text>
            <rect x={x0} y={(rowH - barH) / 2} width={w} height={barH} rx="2" fill={colors[k]} style={{ width: w, transition: 'width 0.5s linear' }} />
            <text y={rowH / 2 + spec.textSize * 0.35} fontSize={spec.textSize} fontWeight={spec.textBold ? 700 : 400} fill={ink.text} style={{ transform: `translateX(${x0 + w + 6}px)`, transition: MOVE }}>
              {v.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </text>
          </g>
        )
      })}
    </ChartFrame>
  )
}

export const raceChart: ChartDefinition = {
  type: '바 차트 레이스',
  en: 'Bar chart race',
  desc: '시간에 따라 순위가 바뀌는 막대',
  icon: BarChartHorizontal,
  tint: 'bg-[#FFF3E8]',
  // rows are the time points in order and each value column is one competitor; the options panel plays the rows one after another
  supports: { barWidth: true, sliceColors: false, axes: true, sortable: false, multiSeries: true, maxSeries: 20, race: true, labelName: '시간 열', noLabelDir: true, noLegend: true },
  Component: RaceChart,
}
