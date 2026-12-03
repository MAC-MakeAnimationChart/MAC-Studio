import { inkFor } from '@/lib/chart-palette'
import type { ChartSpec } from '@/lib/chart-spec'
import { PLOT_H, SvgText, W, frameLayout, textWidth, type Layout } from './frame'

// Shared by the charts that color a grid of cells (heatmap, correlation matrix).
const RIGHT = 24
const MAX_ROW_LABEL = 120
const MIN_CELL_H = 18
const MAX_CELL_H = 40
const MAX_SQUARE = 64

export type HeatCell = { fill: string; opacity: number; text: string; textColor: string }

// `square` makes the cells square (a matrix of one set of columns against itself) and centers the grid.
export function heatLayout(spec: ChartSpec, rowLabels: string[], colLabels: string[], square = false) {
  const widest = Math.min(MAX_ROW_LABEL, Math.max(0, ...rowLabels.map((l) => textWidth(l, spec.textSize))))
  const left = 12 + widest + 8
  const free = W - left - RIGHT
  const cols = Math.max(colLabels.length, 1)
  const rows = Math.max(rowLabels.length, 1)
  const cw = square ? Math.min(free / cols, MAX_SQUARE) : free / cols
  const ch = square ? cw : Math.max(MIN_CELL_H, Math.min(MAX_CELL_H, PLOT_H / rows))
  const base = frameLayout(spec, { legendRow: spec.legend, axisLabels: true, labels: colLabels })
  // the grid sets its own height: many rows make the chart taller instead of squeezing them
  const delta = rows * ch - PLOT_H
  const layout: Layout = { ...base, H: base.H + delta, plotBottom: base.plotBottom + delta, footerY: base.footerY === null ? null : base.footerY + delta }
  const x0 = square ? left + (free - cw * cols) / 2 : left
  return { layout, x0, y0: base.plotTop, cw, ch }
}

type GridProps = { spec: ChartSpec; geometry: ReturnType<typeof heatLayout>; rowLabels: string[]; colLabels: string[]; cells: HeatCell[][] }

export function HeatGrid({ spec, geometry, rowLabels, colLabels, cells }: GridProps) {
  const ink = inkFor(spec.bg)
  const { layout, x0, y0, cw, ch } = geometry
  // show a label only on every few cells when they are too tight to read
  const rowStep = Math.max(1, Math.ceil((spec.textSize * 1.3) / ch))
  const widest = Math.max(0, ...colLabels.map((l) => textWidth(l, spec.textSize)))
  const colStep = Math.max(1, Math.ceil((spec.xLabelDir === 'horizontal' ? widest + 8 : spec.textSize * (spec.xLabelDir === 'vertical' ? 1.3 : 1.7)) / cw))
  const vertical = spec.xLabelDir === 'vertical'
  return (
    <g>
      {cells.map((row, r) =>
        row.map((cell, c) => {
          const fits = ch >= spec.textSize + 2 && cw >= textWidth(cell.text, spec.textSize) + 4
          return (
            <g key={`${r}-${c}`}>
              <rect x={x0 + c * cw} y={y0 + r * ch} width={cw} height={ch} fill={spec.bg} />
              <rect x={x0 + c * cw} y={y0 + r * ch} width={cw} height={ch} fill={cell.fill} fillOpacity={cell.opacity} stroke={spec.bg} strokeWidth="1" />
              {fits && (
                <SvgText x={x0 + c * cw + cw / 2} y={y0 + r * ch + ch / 2 + spec.textSize * 0.35} size={spec.textSize} bold={spec.textBold} fill={cell.textColor} anchor="middle" maxWidth={cw}>
                  {cell.text}
                </SvgText>
              )}
            </g>
          )
        }),
      )}
      {rowLabels.map((label, r) =>
        r % rowStep ? null : (
          <SvgText key={r} x={x0 - 8} y={y0 + r * ch + ch / 2 + spec.textSize * 0.35} size={spec.textSize} bold={spec.textBold} fill={ink.muted} anchor="end" maxWidth={MAX_ROW_LABEL}>
            {label}
          </SvgText>
        ),
      )}
      {colLabels.map((label, c) => {
        if (c % colStep) return null
        const x = x0 + c * cw + cw / 2
        return spec.xLabelDir === 'horizontal' ? (
          <SvgText key={c} x={x} y={layout.plotBottom + spec.textSize + 6} size={spec.textSize} bold={spec.textBold} fill={ink.muted} anchor="middle" maxWidth={cw * colStep}>
            {label}
          </SvgText>
        ) : (
          <SvgText
            key={c}
            x={x + spec.textSize * (vertical ? 0.35 : 0.3)}
            y={layout.plotBottom + 8}
            size={spec.textSize}
            bold={spec.textBold}
            fill={ink.muted}
            anchor="end"
            maxWidth={110}
            rotate={vertical ? -90 : -45}
          >
            {label}
          </SvgText>
        )
      })}
    </g>
  )
}

const STRIPES = 20
const STRIPE_W = 5

// The color scale: a strip of shades with the lowest and highest value at its ends, right-aligned above the grid.
export function ScaleLegend({ spec, layout, shades, low, high }: { spec: ChartSpec; layout: Layout; shades: (t: number) => { fill: string; opacity: number }; low: string; high: string }) {
  if (!spec.legend || layout.legendY === null) return null
  const ink = inkFor(spec.bg)
  const size = spec.legendSize
  const gap = 6
  const barW = STRIPES * STRIPE_W
  const highW = textWidth(high, size)
  const barX = W - 24 - highW - gap - barW
  const y = layout.legendY
  const box = Math.round(size * 0.85)
  return (
    <g>
      <SvgText x={barX - gap} y={y} size={size} bold={spec.legendBold} fill={ink.text} anchor="end" maxWidth={120}>
        {low}
      </SvgText>
      {Array.from({ length: STRIPES }, (_, i) => {
        const s = shades(i / (STRIPES - 1))
        return (
          <g key={i}>
            <rect x={barX + i * STRIPE_W} y={y - box + 1} width={STRIPE_W} height={box} fill={spec.bg} />
            <rect x={barX + i * STRIPE_W} y={y - box + 1} width={STRIPE_W} height={box} fill={s.fill} fillOpacity={s.opacity} />
          </g>
        )
      })}
      <SvgText x={barX + barW + gap} y={y} size={size} bold={spec.legendBold} fill={ink.text} maxWidth={120}>
        {high}
      </SvgText>
    </g>
  )
}
