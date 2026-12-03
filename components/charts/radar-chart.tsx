import { Radar } from 'lucide-react'
import { seriesColors } from '@/lib/chart-colors'
import { inkFor } from '@/lib/chart-palette'
import { niceStep } from './cartesian'
import { ChartFrame, LegendRow, PLOT_H, SvgText, W, frameLayout, type Layout } from './frame'
import type { ChartComponentProps, ChartDefinition } from './types'

const RADIUS = 100
const RINGS = 4
const MAX_AXIS_LABEL = 130
const FILL_OPACITY = 0.18

export function RadarChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const { series, labels } = data
  const n = labels.length
  const colors = seriesColors(spec, series.length)
  const base = frameLayout(spec, { legendRow: spec.legend, axisLabels: false })
  // room for the circle and the axis names above and below it
  const plotH = 2 * (RADIUS + spec.textSize + 12)
  const delta = plotH - PLOT_H
  const layout: Layout = { ...base, H: base.H + delta, plotBottom: base.plotBottom + delta, footerY: base.footerY === null ? null : base.footerY + delta }
  const cx = W / 2
  const cy = base.plotTop + plotH / 2

  // rings at round values; below 0 is drawn as 0, like the bar charts
  let hi = 0
  for (const s of series) for (const v of s.values) hi = Math.max(hi, v)
  const step = hi > 0 ? niceStep(hi / RINGS) : 1
  const rings = Math.max(1, Math.ceil(Math.round((hi / step) * 1e6) / 1e6))
  const top = rings * step
  const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / Math.max(n, 1)
  const at = (i: number, r: number) => ({ x: cx + r * Math.cos(angle(i)), y: cy + r * Math.sin(angle(i)) })
  const polygon = (r: (i: number) => number) => Array.from({ length: n }, (_, i) => at(i, r(i))).map((p) => `${p.x},${p.y}`)

  return (
    <ChartFrame spec={spec} layout={layout} ariaLabel={spec.title || '레이더 차트'}>
      <LegendRow spec={spec} layout={layout} items={series.map((s, k) => ({ name: s.name, color: colors[k] }))} />
      {n > 0 && (
        <g>
          {Array.from({ length: rings }, (_, k) => (
            <polygon key={k} points={polygon(() => (RADIUS * (k + 1)) / rings).join(' ')} fill="none" stroke={ink.grid} />
          ))}
          {labels.map((_, i) => (
            <line key={i} x1={cx} y1={cy} x2={at(i, RADIUS).x} y2={at(i, RADIUS).y} stroke={ink.grid} />
          ))}
          {Array.from({ length: rings }, (_, k) => (
            <SvgText key={k} x={cx + 3} y={cy - (RADIUS * (k + 1)) / rings - 2} size={Math.max(8, spec.textSize - 1)} fill={ink.muted}>
              {Number(((k + 1) * step).toPrecision(12)).toLocaleString(undefined, { maximumFractionDigits: 6 })}
            </SvgText>
          ))}
          {labels.map((label, i) => {
            const p = at(i, RADIUS + 10)
            const cos = Math.cos(angle(i))
            const sin = Math.sin(angle(i))
            return (
              <SvgText
                key={i}
                x={p.x}
                y={p.y + (sin > 0.3 ? spec.textSize * 0.8 : sin < -0.3 ? -2 : spec.textSize * 0.35)}
                size={spec.textSize}
                bold={spec.textBold}
                fill={ink.text}
                anchor={cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle'}
                maxWidth={MAX_AXIS_LABEL}
              >
                {label}
              </SvgText>
            )
          })}
          {series.map((s, k) => {
            const points = polygon((i) => (RADIUS * Math.min(Math.max(s.values[i], 0), top)) / top)
            return (
              <g key={k}>
                <polygon points={points.join(' ')} fill={colors[k]} fillOpacity={FILL_OPACITY} stroke={colors[k]} strokeWidth="2" strokeLinejoin="round" />
                {points.map((p, i) => {
                  const [x, y] = p.split(',')
                  return <circle key={i} cx={x} cy={y} r="3" fill={colors[k]} />
                })}
              </g>
            )
          })}
        </g>
      )}
    </ChartFrame>
  )
}

export const radarChart: ChartDefinition = {
  type: '레이더 차트',
  en: 'Radar chart',
  desc: '여러 기준을 한눈에 비교',
  icon: Radar,
  tint: 'bg-[#FDF6E3]',
  // the order of the axes is the user's; the axis labels point outward, so there is no x-axis label direction
  supports: { barWidth: false, sliceColors: false, axes: true, sortable: false, multiSeries: true, noLabelDir: true },
  Component: RadarChart,
}
