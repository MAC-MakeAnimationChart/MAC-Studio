import { Globe } from 'lucide-react'
import { geoEqualEarth, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { countryKey } from '@/lib/countries'
import { inkFor } from '@/lib/chart-palette'
import { ChartFrame, PLOT_H, W, frameLayout, type Layout } from './frame'
import { ScaleLegend } from './heat-grid'
import type { ChartComponentProps, ChartDefinition } from './types'

const SIDE = 24
const MAP_W = W - SIDE * 2
const ANTARCTICA = '010'
const MAX_NAMES = 60

// The shapes are drawn once when the module loads (the same flat map every time), not on every render.
const topology = world as unknown as Topology<{ countries: GeometryCollection }>
const countries = {
  type: 'FeatureCollection' as const,
  features: feature(topology, topology.objects.countries).features.filter((f) => f.id !== ANTARCTICA),
}
// Equal Earth keeps areas true to size; the map is cut to the countries so the empty polar strip below is not left blank
const projection = geoEqualEarth().fitWidth(MAP_W, countries)
const path = geoPath(projection)
const MAP_H = Math.ceil(path.bounds(countries)[1][1])
const SHAPES = countries.features.map((f) => {
  const [cx, cy] = path.centroid(f)
  return { key: String(f.id ?? (f.properties as { name?: string } | null)?.name), d: path(f) ?? '', cx, cy }
})

const format = (v: number) => v.toLocaleString(undefined, { maximumFractionDigits: 2 })

// Names the table does not know (by name or ISO code), so the options panel can tell the user which rows are left off the map.
export const unknownCountries = (labels: string[]) => labels.filter((l) => l.trim() && countryKey(l) === null)

export function MapChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  // value and the name as the user wrote it, per country; rows of the same country add up
  const byKey = new Map<string, { value: number; name: string }>()
  data.labels.forEach((label, i) => {
    const key = countryKey(label)
    if (key === null) return
    const prev = byKey.get(key)
    byKey.set(key, { value: (prev?.value ?? 0) + data.values[i], name: prev?.name ?? label })
  })
  let lo = Infinity
  let hi = -Infinity
  for (const { value } of byKey.values()) [lo, hi] = [Math.min(lo, value), Math.max(hi, value)]
  if (!(hi >= lo)) [lo, hi] = [0, 0]
  // the lowest value is nearly blank and the highest is the full chart color; all equal -> full
  const shades = (t: number) => ({ fill: spec.color, opacity: 0.12 + 0.88 * t })
  const level = (v: number) => (hi > lo ? (v - lo) / (hi - lo) : 1)

  const base = frameLayout(spec, { legendRow: spec.legend, axisLabels: false })
  const delta = MAP_H - PLOT_H
  const layout: Layout = { ...base, H: base.H + delta, plotBottom: base.plotBottom + delta, footerY: base.footerY === null ? null : base.footerY + delta }
  const named = spec.pointLabels
    ? SHAPES.filter((s) => byKey.has(s.key) && Number.isFinite(s.cx))
        .sort((a, b) => byKey.get(b.key)!.value - byKey.get(a.key)!.value)
        .slice(0, MAX_NAMES)
    : []

  return (
    <ChartFrame spec={spec} layout={layout} ariaLabel={spec.title || '세계 지도 단계구분도'}>
      <ScaleLegend spec={spec} layout={layout} shades={shades} low={byKey.size ? format(lo) : '-'} high={byKey.size ? format(hi) : '-'} />
      <g transform={`translate(${SIDE} ${base.plotTop})`}>
        {SHAPES.map((s) => {
          const hit = byKey.get(s.key)
          return (
            <g key={s.key}>
              <path d={s.d} fill={spec.bg} />
              <path d={s.d} fill={hit ? spec.color : ink.grid} fillOpacity={hit ? shades(level(hit.value)).opacity : 0.6} stroke={spec.bg} strokeWidth="0.4" strokeLinejoin="round" />
            </g>
          )
        })}
        {named.map((s) => (
          <text
            key={s.key}
            x={s.cx}
            y={s.cy + 3}
            textAnchor="middle"
            fontSize={Math.max(7, spec.textSize - 3)}
            fontWeight={spec.textBold ? 700 : 400}
            fill={ink.text}
            stroke={spec.bg}
            strokeWidth="2.5"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {byKey.get(s.key)!.name}
          </text>
        ))}
      </g>
    </ChartFrame>
  )
}

export const mapChart: ChartDefinition = {
  type: '세계 지도 단계구분도',
  en: 'World choropleth map',
  desc: '국가별 값을 색의 진하기로',
  icon: Globe,
  tint: 'bg-[#E6F0FB]',
  // one row per country (name in Korean or English, or an ISO code) with a value; countries not in the table are left off the map
  supports: { barWidth: false, sliceColors: false, axes: false, sortable: false, observations: 'points', map: true, labelName: '국가 이름 열', noLabelDir: true },
  Component: MapChart,
}
