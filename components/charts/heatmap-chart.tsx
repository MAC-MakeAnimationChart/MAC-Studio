import { Grid3x3 } from 'lucide-react'
import { inkFor } from '@/lib/chart-palette'
import { ChartFrame } from './frame'
import { HeatGrid, ScaleLegend, heatLayout, type HeatCell } from './heat-grid'
import type { ChartComponentProps, ChartDefinition } from './types'

const format = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 2 })

export function HeatmapChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const cellInk = inkFor(spec.color)
  const names = data.series.map((s) => s.name)
  let lo = Infinity
  let hi = -Infinity
  for (const s of data.series) for (const v of s.values) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)]
  if (!(hi >= lo)) [lo, hi] = [0, 0]
  // the lowest value is nearly blank and the highest is the full chart color; all equal -> full
  const level = (v: number) => (hi > lo ? (v - lo) / (hi - lo) : 1)
  const shades = (t: number) => ({ fill: spec.color, opacity: 0.06 + 0.94 * t })
  const cells: HeatCell[][] = data.labels.map((_, r) =>
    data.series.map((s) => {
      const t = level(s.values[r])
      return { ...shades(t), text: format(s.values[r]), textColor: t > 0.55 ? cellInk.text : ink.text }
    }),
  )
  const geometry = heatLayout(spec, data.labels, names)

  return (
    <ChartFrame spec={spec} layout={geometry.layout} ariaLabel={spec.title || '히트맵'}>
      <ScaleLegend spec={spec} layout={geometry.layout} shades={shades} low={format(lo)} high={format(hi)} />
      <HeatGrid spec={spec} geometry={geometry} rowLabels={data.labels} colLabels={names} cells={cells} />
    </ChartFrame>
  )
}

export const heatmapChart: ChartDefinition = {
  type: '히트맵',
  en: 'Heatmap',
  desc: '표의 값을 색의 진하기로',
  icon: Grid3x3,
  tint: 'bg-[#E4F4F6]',
  supports: { barWidth: false, sliceColors: false, axes: true, sortable: true, multiSeries: true, maxSeries: 24 },
  Component: HeatmapChart,
}
