import { Network } from 'lucide-react'
import { accentFor, inkFor } from '@/lib/chart-palette'
import { ChartFrame } from './frame'
import { HeatGrid, ScaleLegend, heatLayout, type HeatCell } from './heat-grid'
import type { ChartComponentProps, ChartDefinition } from './types'

// Pearson correlation of two columns; null when one of them never changes (it has no direction to compare).
function correlation(a: number[], b: number[]) {
  const n = a.length
  if (n < 2) return null
  const meanA = a.reduce((s, v) => s + v, 0) / n
  const meanB = b.reduce((s, v) => s + v, 0) / n
  let cov = 0
  let varA = 0
  let varB = 0
  for (let i = 0; i < n; i++) {
    cov += (a[i] - meanA) * (b[i] - meanB)
    varA += (a[i] - meanA) ** 2
    varB += (b[i] - meanB) ** 2
  }
  if (!varA || !varB) return null
  // float noise can push the ratio a hair past 1
  return Math.max(-1, Math.min(1, cov / Math.sqrt(varA * varB)))
}

export function CorrelationChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const negative = accentFor(spec.color)
  const names = data.series.map((s) => s.name)
  // positive in the chart color, negative in a second color, none (0) blank
  const shades = (t: number) => {
    const r = t * 2 - 1
    return { fill: r >= 0 ? spec.color : negative, opacity: Math.abs(r) * 0.94 + (r === 0 ? 0 : 0.06) }
  }
  const cells: HeatCell[][] = data.series.map((a, i) =>
    data.series.map((b, j) => {
      const r = i === j ? 1 : correlation(a.values, b.values)
      if (r === null) return { fill: spec.bg, opacity: 0, text: '–', textColor: ink.muted }
      const s = shades((r + 1) / 2)
      return { ...s, text: r.toFixed(2), textColor: s.opacity > 0.55 ? inkFor(s.fill).text : ink.text }
    }),
  )
  const geometry = heatLayout(spec, names, names, true)

  return (
    <ChartFrame spec={spec} layout={geometry.layout} ariaLabel={spec.title || '상관 행렬 그래프'}>
      <ScaleLegend spec={spec} layout={geometry.layout} shades={shades} low="-1" high="1" />
      <HeatGrid spec={spec} geometry={geometry} rowLabels={names} colLabels={names} cells={cells} />
    </ChartFrame>
  )
}

export const correlationChart: ChartDefinition = {
  type: '상관 행렬 그래프',
  en: 'Correlation matrix plot',
  desc: '열끼리 함께 움직이는 정도',
  icon: Network,
  tint: 'bg-[#E4F4F6]',
  // every row is one observation of all the picked columns, so rows are not sorted or cut
  supports: { barWidth: false, sliceColors: false, axes: true, sortable: false, multiSeries: true, maxSeries: 24, observations: 'pooled' },
  Component: CorrelationChart,
}
