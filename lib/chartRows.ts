import { isRound, NEEDS, type ChartType } from "@/lib/chartCatalog";

// The data the original 12 chart types draw. The editor and the My Page preview both call this,
// so a saved chart looks like it did in the editor (QA ④: blank values, merged duplicate names).
const num = (v: string) => Number((v ?? "").replace(/,/g, ""));
export const rowLimit = (t: ChartType) => (isRound(t) ? 400 : t === "line" || t === "area" || t === "stackArea" ? 5000 : 30);

export type OriginalInput = {
  kind: ChartType;
  rows: string[][];
  names: string[]; // column names
  labelCol: number;
  vc: number; // main value column
  vcs: number[]; // chosen value columns
  ec: number; // error column or -1
  sort: number;
  count: string | number;
  merge: number; // 0 sum, 1 average, 2 off
  inChart: (rowIndex: number) => boolean;
};

export function originalChartData({ kind, rows: all, names, labelCol, vc, vcs, ec, sort, count, merge, inChart }: OriginalInput) {
  const need = NEEDS[kind];
  let rows = all.map((r, i) => ({ r, i })).filter(({ i }) => inChart(i));
  // QA C-01: a blank cell is "no value" (NaN), not 0 — it is not drawn and not counted. Sorting alone treats it as 0
  const cell = (r: string[], ci: number) => ((r[ci] ?? "").trim() === "" || !Number.isFinite(num(r[ci])) ? NaN : num(r[ci]));
  const v0 = (x: { r: string[] }) => (need.multi ? vcs.reduce((s, ci) => s + (Number.isFinite(cell(x.r, ci)) ? cell(x.r, ci) : 0), 0) : num(x.r[vc]));
  // QA C-09: line and area keep blank rows as NaN so the line breaks at the gap
  if (!need.multi && kind !== "line" && kind !== "area") rows = rows.filter(({ r }) => r[vc] !== "" && Number.isFinite(num(r[vc])));
  // QA D-06: repeated item names are summed (default) or averaged — not for order-bound charts (line, waterfall, error bar)
  if (merge < 2 && (kind === "bar" || kind === "pie" || kind === "donut" || kind === "pareto")) {
    const groups = new Map<string, { x: (typeof rows)[number]; sum: number; n: number }>();
    for (const x of rows) {
      const key = x.r[labelCol] ?? "";
      const g = groups.get(key);
      if (g) {
        g.sum += num(x.r[vc]);
        g.n += 1;
      } else groups.set(key, { x, sum: num(x.r[vc]), n: 1 });
    }
    if (groups.size < rows.length) rows = [...groups.values()].map(({ x, sum, n }) => ({ i: x.i, r: x.r.map((v, ci) => (ci === vc ? String(merge === 1 ? sum / n : sum) : v)) }));
  }
  const name = (x: { r: string[] }) => x.r[labelCol] ?? "";
  if (need.autoSort) rows = [...rows].sort((a, b) => v0(b) - v0(a));
  else if (need.sort) {
    if (sort === 1) rows = [...rows].sort((a, b) => v0(b) - v0(a));
    if (sort === 2) rows = [...rows].sort((a, b) => v0(a) - v0(b));
    if (sort === 3) rows = [...rows].sort((a, b) => name(a).localeCompare(name(b), "ko", { numeric: true }));
    if (sort === 4) rows = [...rows].sort((a, b) => name(b).localeCompare(name(a), "ko", { numeric: true }));
  }
  const top = Number(count) > 0 ? Number(count) : rows.length;
  rows = rows.slice(0, top);
  const limit = rowLimit(kind);
  const cut = rows.length > limit;
  rows = rows.slice(0, limit);
  return {
    labels: rows.map((x) => x.r[labelCol] || "—"),
    series: vcs.map((ci) => ({ name: names[ci] ?? "", values: rows.map((x) => cell(x.r, ci)) })),
    errors: kind === "errorBar" && ec >= 0 ? rows.map((x) => num(x.r[ec]) || 0) : undefined,
    cut,
  };
}
