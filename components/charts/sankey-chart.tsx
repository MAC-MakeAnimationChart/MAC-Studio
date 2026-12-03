import { Workflow } from 'lucide-react'
import { paletteFrom, inkFor } from '@/lib/chart-palette'
import { ChartFrame, PLOT_H, W, frameLayout, textWidth, type Layout } from './frame'
import type { ChartData } from '@/lib/chart-data'
import type { ChartComponentProps, ChartDefinition } from './types'

const NODE_W = 12
const GAP = 10
const PER_NODE = 30
const LEFT = 24
const MAX_LABEL = 110
const SWEEPS = 8
const LINK_OPACITY = 0.35

type Node = { name: string; col: number; y: number; h: number; value: number; inLinks: number[]; outLinks: number[] }
type Link = { from: number; to: number; value: number; sy: number; ty: number }

// Flows between named nodes -> columns, vertical positions and link bands (a Sankey layout).
// Flows that go back to an earlier node (a loop) or stay on one node cannot be drawn left to right and are left out.
function sankey(data: ChartData, fullH: number) {
  const merged = new Map<string, number>()
  data.labels.forEach((label, i) => {
    const from = label.trim()
    const to = (data.targets[i] ?? '').trim()
    const value = data.values[i]
    if (!from || !to || from === to || !(value > 0)) return
    merged.set(`${from}\u0000${to}`, (merged.get(`${from}\u0000${to}`) ?? 0) + value)
  })
  const names: string[] = []
  const index = new Map<string, number>()
  const id = (name: string) => {
    if (!index.has(name)) {
      index.set(name, names.length)
      names.push(name)
    }
    return index.get(name)!
  }
  const all = [...merged].map(([key, value]) => {
    const [from, to] = key.split('\u0000')
    return { from: id(from), to: id(to), value }
  })
  const out: number[][] = names.map(() => [])
  all.forEach((l, k) => out[l.from].push(k))

  // depth-first walk: a link into a node that is still being visited closes a loop
  const state = names.map(() => 0)
  const loop = new Set<number>()
  const finished: number[] = []
  const visit = (u: number) => {
    state[u] = 1
    for (const k of out[u]) {
      const v = all[k].to
      if (state[v] === 1) loop.add(k)
      else if (state[v] === 0) visit(v)
    }
    state[u] = 2
    finished.push(u)
  }
  names.forEach((_, u) => state[u] === 0 && visit(u))
  const kept = all.filter((_, k) => !loop.has(k))

  const nodes: Node[] = names.map((name) => ({ name, col: 0, y: 0, h: 0, value: 0, inLinks: [], outLinks: [] }))
  const links: Link[] = kept.map((l) => ({ ...l, sy: 0, ty: 0 }))
  links.forEach((l, k) => {
    nodes[l.from].outLinks.push(k)
    nodes[l.to].inLinks.push(k)
  })
  // a node sits one column right of its furthest source; nodes that only receive go to the last column
  for (const u of [...finished].reverse()) for (const k of nodes[u].outLinks) nodes[links[k].to].col = Math.max(nodes[links[k].to].col, nodes[u].col + 1)
  const last = Math.max(0, ...nodes.map((n) => n.col))
  for (const n of nodes) if (!n.outLinks.length) n.col = last
  for (const n of nodes)
    n.value = Math.max(
      n.inLinks.reduce((s, k) => s + links[k].value, 0),
      n.outLinks.reduce((s, k) => s + links[k].value, 0),
    )

  const columns: number[][] = Array.from({ length: last + 1 }, () => [])
  nodes.forEach((n, u) => columns[n.col].push(u))
  const plotH = Math.max(fullH, Math.max(0, ...columns.map((c) => c.length)) * PER_NODE)
  // one scale for every column, so a bigger flow is a thicker band everywhere
  const scale = Math.min(...columns.filter((c) => c.length).map((c) => (plotH - (c.length - 1) * GAP) / c.reduce((s, u) => s + nodes[u].value, 0)))
  for (const n of nodes) n.h = n.value * scale
  const place = (c: number[]) => {
    const total = c.reduce((s, u) => s + nodes[u].h, 0) + (c.length - 1) * GAP
    let y = (plotH - total) / 2
    for (const u of c) {
      nodes[u].y = y
      y += nodes[u].h + GAP
    }
  }
  columns.forEach(place)
  // sweep back and forth, moving each node toward the weighted middle of what it connects to, so fewer bands cross
  const centre = (u: number) => nodes[u].y + nodes[u].h / 2
  const pull = (c: number[], side: 'inLinks' | 'outLinks') => {
    const target = (k: number) => (side === 'inLinks' ? links[k].from : links[k].to)
    const key = new Map(
      c.map((u) => {
        const ks = nodes[u][side]
        const sum = ks.reduce((s, k) => s + links[k].value, 0)
        return [u, sum ? ks.reduce((s, k) => s + centre(target(k)) * links[k].value, 0) / sum : centre(u)] as const
      }),
    )
    c.sort((a, b) => key.get(a)! - key.get(b)!)
    place(c)
  }
  for (let i = 0; i < SWEEPS; i++) {
    for (let c = 1; c <= last; c++) pull(columns[c], 'inLinks')
    for (let c = last - 1; c >= 0; c--) pull(columns[c], 'outLinks')
  }
  // each band leaves and enters its node in the order of the node it connects to
  for (const n of nodes) {
    let y = 0
    for (const k of [...n.outLinks].sort((a, b) => centre(links[a].to) - centre(links[b].to))) {
      links[k].sy = y
      y += links[k].value * scale
    }
    y = 0
    for (const k of [...n.inLinks].sort((a, b) => centre(links[a].from) - centre(links[b].from))) {
      links[k].ty = y
      y += links[k].value * scale
    }
  }
  return { nodes, links, last, plotH, scale }
}

export function SankeyChart({ spec, data }: ChartComponentProps) {
  const ink = inkFor(spec.bg)
  const probe = sankey(data, PLOT_H)
  const lastNames = probe.nodes.filter((n) => n.col === probe.last).map((n) => textWidth(n.name, spec.textSize))
  // the labels of the last column sit to the right of its nodes, so they need room there
  const right = 24 + Math.min(MAX_LABEL, Math.max(0, ...lastNames)) + 6
  const base = frameLayout(spec, { legendRow: false, axisLabels: false })
  const { nodes, links, last, plotH, scale } = probe
  const delta = plotH - PLOT_H
  const layout: Layout = { ...base, H: base.H + delta, plotBottom: base.plotBottom + delta, footerY: base.footerY === null ? null : base.footerY + delta }
  const colors = paletteFrom(spec.color)
  const x = (col: number) => LEFT + (last === 0 ? 0 : (col * (W - LEFT - right - NODE_W)) / last)
  const top = base.plotTop

  return (
    <ChartFrame spec={spec} layout={layout} ariaLabel={spec.title || '생키 다이어그램'}>
      {links.map((l, k) => {
        const a = nodes[l.from]
        const b = nodes[l.to]
        const h = l.value * scale
        const [x0, x1] = [x(a.col) + NODE_W, x(b.col)]
        const [y0, y1] = [top + a.y + l.sy, top + b.y + l.ty]
        const mid = (x0 + x1) / 2
        return (
          <path
            key={k}
            d={`M${x0},${y0} C${mid},${y0} ${mid},${y1} ${x1},${y1} L${x1},${y1 + h} C${mid},${y1 + h} ${mid},${y0 + h} ${x0},${y0 + h} Z`}
            fill={colors[l.from % colors.length]}
            fillOpacity={LINK_OPACITY}
          />
        )
      })}
      {nodes.map((n, u) => (
        <g key={u}>
          <rect x={x(n.col)} y={top + n.y} width={NODE_W} height={Math.max(1, n.h)} rx="2" fill={colors[u % colors.length]} />
          <text
            x={x(n.col) + NODE_W + 6}
            y={top + n.y + n.h / 2 + spec.textSize * 0.35}
            fontSize={spec.textSize}
            fontWeight={spec.textBold ? 700 : 400}
            fill={ink.text}
            stroke={spec.bg}
            strokeWidth="3"
            strokeLinejoin="round"
            paintOrder="stroke"
            textLength={textWidth(n.name, spec.textSize) > MAX_LABEL ? MAX_LABEL : undefined}
            lengthAdjust="spacingAndGlyphs"
          >
            {n.name}
          </text>
        </g>
      ))}
    </ChartFrame>
  )
}

export const sankeyChart: ChartDefinition = {
  type: '생키 다이어그램',
  en: 'Sankey diagram',
  desc: '흐름의 양을 띠 굵기로',
  icon: Workflow,
  tint: 'bg-[#FDF6E3]',
  // each row is one flow (from -> to, with an amount); node colors come from the palette in order of appearance
  supports: { barWidth: false, sliceColors: false, axes: true, sortable: false, observations: 'points', flow: true, labelName: '출발 열', noLegend: true, noLabelDir: true },
  Component: SankeyChart,
}
