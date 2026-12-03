import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { ChartData } from '@/lib/chart-data'
import type { ChartSpec, RowSort } from '@/lib/chart-spec'

export type ChartComponentProps = { spec: ChartSpec; data: ChartData }

// Which options make sense for a chart. The options panel hides the ones a chart doesn't support.
export type ChartSupports = {
  barWidth: boolean // bar thickness slider
  itemColors?: boolean // single chart color by default, but each item (bar) can be recolored one by one (bar chart)
  sliceColors: boolean // each category can get its own color (pie)
  axes: boolean // axis label size / bold
  sortable: boolean // ordering rows (by value / name) makes sense (false when row order is the meaning, e.g. time series)
  errorBars?: boolean // a ± column can be picked (error bar chart)
  multiSeries?: boolean // several value columns can be picked, one series each (grouped / stacked bars, ...)
  maxSeries?: number // how many columns a multi-series chart can use; the 8 palette colors by default (heatmap and correlation need no color per column)
  hierarchy?: boolean // an upper-level column can be picked to group the items (treemap, sunburst)
  // each row is one observation of the value column (distribution charts): no sort or "show N", blank cells are left out.
  // 'grouped' charts draw one shape per distinct label, 'pooled' charts ignore the label column,
  // 'points' charts draw one mark per row and use the label as its name.
  observations?: 'grouped' | 'pooled' | 'points'
  xy?: boolean // an x number column is picked besides the value (y) column (scatter, bubble)
  sizeColumn?: boolean // a third number column sets the size of each point (bubble)
  flow?: boolean // a destination column is picked besides the label (source) and value (amount) columns (sankey)
  race?: boolean // the rows are time points that the options panel can play one after another (bar chart race)
  map?: boolean // each row is a country (name or ISO code) painted on a world map; the options panel lists names it does not know (world map)
  aggregate?: boolean // rows with the same name can be combined into one (sum, mean, count): bar, pie and the like
  dates?: boolean // start and end date columns are picked instead of a value column (gantt)
  labelName?: string // what the label column is called in the options panel, when not "항목 이름 열" (gantt: tasks)
  noLabelDir?: boolean // the x-axis label direction does not apply (radar, gantt), so the options panel hides it
  noLegend?: boolean // there is nothing a legend could say, so the options panel hides it
  binWidth?: boolean // the width of the value bins can be set (histogram)
  smoothing?: boolean // how smooth the density curve is can be set (density, violin)
  shapeName?: string // what the barWidth / barShade section calls the shape when it is not a bar
}

// One entry per chart type. To add a chart: write <name>-chart.tsx exporting a definition,
// then add it to registry.ts. Nothing else needs to change.
export type ChartDefinition = {
  type: string // the name stored in saved charts (Korean label)
  en: string
  desc: string
  icon: LucideIcon
  tint: string // tailwind background class for its icon tile
  supports: ChartSupports
  // Rows are always drawn in this order (e.g. pareto: largest first), so "show N" keeps the right ones.
  // Set `supports.sortable` to false with it, since the user's sort would be ignored.
  sort?: Exclude<RowSort, 'none'>
  Component: ComponentType<ChartComponentProps>
}
