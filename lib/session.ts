"use client";

/**
 * session — the screens' single door to sign-in and saving (12/05 MAC-Studio port).
 *
 * The screens (components/page/*, components/sections/SiteHeader) were designed against this small API,
 * so it stays the same; underneath it now uses the team's real functions:
 *  - who is signed in: lib/auth.ts (`useUser`, `login`, `logout`) — the backend session in real mode,
 *    a browser label in mock mode (NEXT_PUBLIC_IS_MOCK).
 *  - saved datasets: lib/saved.ts (`mac-studio:saved:v3:<user>`, 90-day retention) and, outside mock
 *    mode, lib/saved-sync.ts mirrors each save to the backend (POST /datasets, PATCH /charts/{id}).
 *
 * A saved chart is stored as a real ChartSpec (the backend's `figure`): the chart type is the catalog's
 * Korean name and the columns the screens picked go into labelCol / valueCol / extraCols / xCol …
 * The editor's whole state (options, background, rows, sort, count) also rides along in `editor`, so a
 * reopened chart looks exactly as it was saved; the fields ChartSpec already has (subtitle, footer, legend,
 * row range, sort, topN, errorCol, xLabelDir, pointLabels, raceBars) are filled in from it as well.
 * The screens read it back as MyChart.
 */
import { useMemo, useSyncExternalStore } from "react";
import { limits } from "@/content/common";
import type { ChartOpts } from "@/components/page/DataChart";
import type { SavedEditorState } from "@/components/page/EditorTool";
import type { MyChart, MyDataset } from "@/content/pages";
import { isMock } from "@/lib/api-client";
import { login, logout, useUser } from "@/lib/auth";
import { CATALOG, type ChartType } from "@/lib/chartCatalog";
import { createChartSpec, type ChartSpec, type LabelDir, type RowSort } from "@/lib/chart-spec";
import { deleteOnServer, mirrorToServer } from "@/lib/saved-sync";
import { newId, overStorageLimit, readSaved, today, upsertSaved, useSaved, writeSaved, type SavedDataset } from "@/lib/saved";
import { PENDING_SAVE_KEY, USER_KEY } from "@/lib/storage-keys";

export type Session = { email: string };

const noop = () => () => {};
/** true after the first client render: before that the screen matches the server markup (signed out) */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/** sign-in state — `ready` is false on the first render so it never differs from the server markup */
export function useSession() {
  const user = useUser();
  const ready = useHydrated();
  return { session: ready && user ? { email: user } : null, ready };
}

/** the label of the signed-in user (email, or the member id when there is none), or null */
const currentUser = () => {
  try {
    return localStorage.getItem(USER_KEY) || null;
  } catch {
    return null;
  }
};

/** marks the browser as signed in once the backend (or the mock) accepted the user */
export const signIn = (label: string) => login(label);
export const signOut = () => logout();

/** members may upload 10 MB, guests 5 MB */
export const uploadLimitMb = (member: boolean) => (member ? limits.memberMb : limits.guestMb);

// ---- chart <-> ChartSpec ----

const NAME_OF = new Map(CATALOG.filter((c) => c.type).map((c) => [c.type as ChartType, c.name]));
const KIND_OF = new Map(CATALOG.filter((c) => c.type).map((c) => [c.name, c.type as ChartType]));

// the screens mark "no column" with -1 (lib/chartColumns NO_COLS), ChartSpec with null
const col = (i: number) => (i >= 0 ? i : null);
const uncol = (i: number | null | undefined) => (i === null || i === undefined ? -1 : i);

// the editor's sort buttons (0 none, 1 value high→low, 2 low→high, 3 name A→Z, 4 Z→A) and axis label direction
const SORTS: RowSort[] = ["none", "valueDesc", "valueAsc", "nameAsc", "nameDesc"];
const DIRS: Record<string, LabelDir> = { h: "horizontal", v: "vertical", diag: "diagonal" };

/** a saved chart: ChartSpec plus the editor state it was saved with */
type SavedSpec = ChartSpec & { editor?: Partial<SavedEditorState> };

/** the ChartSpec fields that mean the same thing as an editor setting */
const specFields = (s: Partial<SavedEditorState> | undefined): Partial<ChartSpec> => {
  if (!s) return {};
  const o = s.opts;
  const n = s.count ? Number(s.count) : 0;
  return {
    ...(o
      ? {
          subtitle: o.subtitle,
          footer: o.source,
          legend: o.legend,
          xLabelDir: DIRS[o.xDir] ?? "horizontal",
          pointLabels: o.pointLabels,
          raceBars: o.raceBars,
        }
      : {}),
    ...(s.rowMode ? { rowMode: s.rowMode === "pick" ? "manual" : "range", rowStart: s.rowFrom ?? 1, rowEnd: s.rowTo ?? null } : {}),
    ...(s.picked ? { picked: s.picked.map((i) => i + 1) } : {}), // ChartSpec counts rows from 1
    ...(s.sort !== undefined ? { sort: SORTS[s.sort] ?? "none" } : {}),
    topN: n > 0 ? n : null,
    ...(s.errorCol !== undefined ? { errorCol: s.errorCol >= 0 ? s.errorCol : null } : {}),
  };
};

const toSpec = (id: string, chart: Omit<MyChart, "id">, head: string[], rows: string[][], name: string): SavedSpec => {
  const base = createChartSpec(id, NAME_OF.get(chart.kind) ?? "", { name, headers: head, rows });
  const values = chart.values?.length ? chart.values : [chart.value];
  const cols = chart.cols;
  return {
    ...base,
    ...specFields(chart.state),
    ...(chart.state ? { editor: chart.state } : {}),
    title: chart.title,
    labelCol: chart.label ?? 0,
    valueCol: values[0] ?? chart.value,
    extraCols: values.slice(1),
    ...(cols
      ? { xCol: col(cols.x), sizeCol: col(cols.size), targetCol: col(cols.target), startCol: col(cols.start), endCol: col(cols.end), groupCol: col(cols.group) }
      : {}),
  };
};

/**
 * Charts saved before 12/05 (the earlier editor) have no `editor`. What the two editors share with ChartSpec
 * (subtitle, source line, legend, axis label direction, point labels, race bars, rows, sort, top N, ± column)
 * is read back from the ChartSpec fields so the chart reopens as it was; the earlier editor's own look
 * (hex colors, font, text sizes, margins, bar width …) has no counterpart in this editor and opens with its defaults.
 */
const SORT_INDEX = new Map(SORTS.map((s, i) => [s, i]));
const DIR_KEY: Record<LabelDir, ChartOpts["xDir"]> = { horizontal: "h", vertical: "v", diagonal: "diag" };
const legacyState = (spec: SavedSpec): Partial<SavedEditorState> => {
  const opts: Partial<ChartOpts> = {};
  if (typeof spec.subtitle === "string") opts.subtitle = spec.subtitle;
  if (typeof spec.footer === "string") opts.source = spec.footer;
  if (typeof spec.legend === "boolean") opts.legend = spec.legend;
  if (spec.xLabelDir && DIR_KEY[spec.xLabelDir]) opts.xDir = DIR_KEY[spec.xLabelDir];
  if (typeof spec.pointLabels === "boolean") opts.pointLabels = spec.pointLabels;
  if (typeof spec.raceBars === "number") opts.raceBars = spec.raceBars;
  const manual = spec.rowMode === "manual";
  return {
    // EditorTool lays these over its own defaults ({ ...start, ...opts }), so the missing options keep their default
    opts: opts as ChartOpts,
    rowMode: manual ? "pick" : "range",
    ...(manual ? { picked: (spec.picked ?? []).map((n) => n - 1) } : {}), // ChartSpec counts rows from 1
    ...(!manual && spec.rowStart ? { rowFrom: spec.rowStart } : {}),
    ...(!manual && spec.rowEnd ? { rowTo: spec.rowEnd } : {}),
    sort: SORT_INDEX.get(spec.sort) ?? 0,
    count: spec.topN ? String(spec.topN) : "",
    ...(typeof spec.errorCol === "number" ? { errorCol: spec.errorCol } : {}),
  };
};

const fromSpec = (spec: SavedSpec): MyChart | null => {
  const kind = KIND_OF.get(spec.type);
  if (!kind) return null;
  const values = [spec.valueCol, ...(spec.extraCols ?? [])];
  return {
    id: spec.id,
    kind,
    title: spec.title ?? "",
    value: spec.valueCol,
    values,
    label: spec.labelCol,
    // only the newer chart kinds read `cols` (the screens check isPlus), so it is always filled in
    cols: { x: uncol(spec.xCol), size: uncol(spec.sizeCol), target: uncol(spec.targetCol), start: uncol(spec.startCol), end: uncol(spec.endCol), group: uncol(spec.groupCol) },
    // charts saved before 12/05 (the earlier editor) have no editor state: read back the settings both editors share
    state: spec.editor ?? legacyState(spec),
  };
};

const toMy = (f: SavedDataset): MyDataset => ({
  id: f.id,
  name: f.name,
  saved: f.date.replace(/(^|\s)0(\d)/g, "$1$2"), // the team stores "12월 05일"; screens show "12월 5일"
  head: f.dataset.headers,
  rows: f.dataset.rows,
  charts: (f.charts ?? []).map(fromSpec).filter((c): c is MyChart => c !== null),
  localOnly: !isMock && !f.sync?.datasetId,
});

// ---- saved datasets ----

/** the signed-in user's saved datasets, newest first */
export const getSaved = (): MyDataset[] => {
  const user = typeof window === "undefined" ? null : currentUser();
  return user ? readSaved(user).map(toMy) : [];
};

/** the same list as a live value: it follows saves and deletes (and other tabs) without reloading */
export function useSavedSets(): MyDataset[] {
  const { session } = useSession();
  const list = useSaved(session?.email ?? null);
  return useMemo(() => list.map(toMy), [list]);
}

export type SaveResult = { ok: true; folderId: string; chartId: string } | { ok: false; reason: "signed-out" | "storage-full" | "write-failed" };

/** 'a.csv' → 'a (2).csv' (QA S-06: a different file with the same name gets its own folder) */
const uniqueName = (list: SavedDataset[], name: string) => {
  if (!list.some((f) => f.name === name)) return name;
  const dot = name.lastIndexOf(".");
  const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
  for (let n = 2; ; n++) {
    const next = `${stem} (${n})${ext}`;
    if (!list.some((f) => f.name === next)) return next;
  }
};

/**
 * saves a chart, then mirrors it to the backend. Folders and charts are told apart by id (QA S-06 · S-09):
 * `target` names the folder / chart the editor was opened from (or created by an earlier save in the same
 * editing session); without it a new folder and a new chart are made, never overwriting one that has the same name.
 */
export function saveChart(set: { name: string; head: string[]; rows: string[][] }, chart: Omit<MyChart, "id">, target?: { folderId?: string; chartId?: string }): SaveResult {
  const user = currentUser();
  if (!user) return { ok: false, reason: "signed-out" };
  const list = readSaved(user);
  const prev = target?.folderId ? list.find((f) => f.id === target.folderId) : undefined;
  const name = prev ? prev.name : uniqueName(list, set.name);
  const dataset = { name, headers: set.head, rows: set.rows };
  const chartId = target?.chartId ?? newId();
  const spec = toSpec(chartId, chart, set.head, set.rows, name);
  const datasetChanged = !prev || JSON.stringify(prev.dataset) !== JSON.stringify(dataset);
  const folder: SavedDataset = {
    id: prev?.id ?? target?.folderId ?? newId(),
    name,
    date: today(),
    dataset,
    charts: [...(prev?.charts ?? []).filter((c) => c.id !== chartId), spec],
    sync: prev?.sync,
  };
  const next = upsertSaved(list, folder);
  if (overStorageLimit(next)) return { ok: false, reason: "storage-full" };
  if (!writeSaved(user, next)) return { ok: false, reason: "write-failed" };
  if (!isMock) mirrorToServer(user, folder.id, dataset, spec, datasetChanged, true, false);
  return { ok: true, folderId: folder.id, chartId };
}

/**
 * writes the whole list back (mypage deletes). The backend has no delete API yet, so this is local only.
 * A chart the screens cannot show (a type the catalog does not know) is never in `all`, so it is kept as it is:
 * deleting another chart in the same folder must not take it with it. Deleting the folder removes it.
 */
export function setSaved(all: MyDataset[]) {
  const user = currentUser();
  if (!user) return;
  const byId = new Map(readSaved(user).map((f) => [f.id, f]));
  const next = all.flatMap((d) => {
    const f = byId.get(d.id);
    if (!f) return [];
    const keep = new Set(d.charts.map((c) => c.id));
    return [{ ...f, charts: f.charts.filter((c) => keep.has(c.id) || !KIND_OF.has(c.type)) }];
  });
  writeSaved(user, next);
}

/**
 * A guest presses 'save' in the editor → goes to log in or sign up. The chart is held for that trip
 * (sessionStorage) and saved the moment they are signed in, so the work is not lost.
 */
type Pending = { set: { name: string; head: string[]; rows: string[][] }; chart: Omit<MyChart, "id"> };
export function holdPending(p: Pending) {
  try {
    sessionStorage.setItem(PENDING_SAVE_KEY, JSON.stringify(p));
  } catch {
    /* without storage the chart has to be made again after signing in */
  }
}
/** saves the held chart, if any; true when it was saved */
export function flushPending() {
  try {
    const v = sessionStorage.getItem(PENDING_SAVE_KEY);
    if (!v) return false;
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    const p = JSON.parse(v) as Pending;
    return saveChart(p.set, p.chart).ok;
  } catch {
    return false;
  }
}

/**
 * deletes a chart or a whole folder (QA S-05). What the backend holds is deleted first; if that fails nothing is
 * removed here, so the list never claims something is gone that the server still has. Returns false on failure.
 */
export async function deleteSaved(target: { type: "set"; setId: string } | { type: "chart"; setId: string; chartId: string }): Promise<boolean> {
  const user = currentUser();
  if (!user) return false;
  const list = readSaved(user);
  const folder = list.find((f) => f.id === target.setId);
  if (!folder) return true;
  if (target.type === "set") {
    if (folder.sync?.datasetId && !(await deleteOnServer("dataset", folder.sync.datasetId))) return false;
    return writeSaved(user, readSaved(user).filter((f) => f.id !== target.setId));
  }
  const serverId = folder.sync?.charts[target.chartId]?.id;
  if (serverId && !(await deleteOnServer("chart", serverId))) return false;
  return writeSaved(
    user,
    readSaved(user).map((f) => {
      if (f.id !== target.setId) return f;
      const charts = { ...(f.sync?.charts ?? {}) };
      delete charts[target.chartId];
      return { ...f, charts: f.charts.filter((c) => c.id !== target.chartId), sync: f.sync ? { ...f.sync, charts } : f.sync };
    }),
  );
}
