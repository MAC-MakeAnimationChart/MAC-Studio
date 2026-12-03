import { useSyncExternalStore } from "react";
import { getChart } from "@/components/charts/registry";
import {
  autoTitle,
  createChartSpec,
  defaultExtraCols,
  defaultHierarchy,
  defaultLegend,
  defaultDates,
  defaultFlow,
  defaultXY,
  normalizeChart,
  type ChartSpec,
} from "./chart-spec";
import type { Dataset } from "./csv";
import { newId } from "./saved";

// The studio's working state lives entirely in the browser: an in-memory store shared by the
// /studio and /studio/editor pages, mirrored to sessionStorage (best effort) so a refresh
// keeps small files. Nothing is sent to a server. One session edits exactly one chart.
// Where the user came from, so the editor's back button goes to the right place.
export type Origin = "studio" | "mypage";

// `folderId` is the saved folder this work belongs to (null until it is saved or opened from one).
type Workspace = {
  dataset: Dataset | null;
  chart: ChartSpec | null;
  folderId: string | null;
  origin: Origin;
  hydrated: boolean;
  unsaved: boolean;
};

const EMPTY: Workspace = {
  dataset: null,
  chart: null,
  folderId: null,
  origin: "studio",
  hydrated: false,
  unsaved: false,
};
const KEY = "mac-studio:workspace:v2";

let state: Workspace = EMPTY;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  try {
    if (state.dataset)
      sessionStorage.setItem(
        KEY,
        JSON.stringify({
          dataset: state.dataset,
          chart: state.chart,
          folderId: state.folderId,
          origin: state.origin,
        }),
      );
    else sessionStorage.removeItem(KEY);
  } catch {
    // too large for sessionStorage or storage blocked: the in-memory copy still works
  }
}

function set(next: Partial<Workspace>) {
  state = { ...state, ...next };
  persist();
  emit();
}

export function useWorkspace(): Workspace {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => EMPTY,
  );
}

// Call once from an effect after mount, so server and client render the same first frame.
export function hydrateWorkspace() {
  if (state.hydrated) return;
  let restored: Partial<Workspace> = {};
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw && !state.dataset) {
      const parsed = JSON.parse(raw);
      restored = {
        dataset: parsed.dataset ?? null,
        chart: parsed.chart ? normalizeChart(parsed.chart) : null,
        folderId: parsed.folderId ?? null,
        origin: parsed.origin === "mypage" ? "mypage" : "studio",
      };
    }
  } catch {
    // ignore unreadable storage
  }
  state = { ...state, ...restored, hydrated: true };
  emit();
}

export function loadDataset(dataset: Dataset, folderId: string | null = null) {
  set({ dataset, chart: null, folderId, origin: "studio" });
}

// Opens a saved chart from the mypage, so the editor's back button returns there.
export function openWorkspace(
  dataset: Dataset,
  chart: ChartSpec | null,
  folderId: string | null = null,
) {
  set({ dataset, chart, folderId, origin: "mypage" });
}

export function setFolderId(folderId: string | null) {
  set({ folderId });
}

export function replaceDataset(dataset: Dataset) {
  set({ dataset });
}

// Picking a chart type creates the one chart for this session, with the conversion defaults
// (see createChartSpec). Changing the type is only possible here, before the editor opens.
export function selectChart(type: string) {
  const { dataset, chart } = state;
  if (!dataset) return;
  if (chart?.type === type) return;
  // multi-series charts start with every number column as a series; other charts keep only one.
  // Charts with an upper level (treemap) start with it picked; other charts drop it.
  const supports = getChart(type).supports;
  const multi = !!supports.multiSeries;
  if (chart) {
    // charts with start and end dates (gantt) pick their own columns too
    const dates = supports.dates ? defaultDates(dataset) : null;
    const flow = supports.flow ? defaultFlow(dataset) : null;
    const columns = supports.hierarchy
      ? defaultHierarchy(dataset)
      : { groupCol: null, labelCol: dates?.labelCol ?? flow?.labelCol ?? chart.labelCol };
    // charts with two number axes pick their own columns; others drop x and size
    const axes = {
      ...(supports.xy
        ? defaultXY(dataset, !!supports.sizeColumn)
        : { xCol: null, sizeCol: null, valueCol: chart.valueCol }),
      startCol: dates?.startCol ?? null,
      endCol: dates?.endCol ?? null,
      targetCol: flow?.targetCol ?? null,
    };
    const followsColumns =
      chart.title ===
      autoTitle(
        dataset,
        chart.xCol ?? chart.labelCol,
        chart.valueCol,
        chart.type,
      );
    return set({
      chart: {
        ...chart,
        type,
        legend: defaultLegend(type, multi),
        extraCols: multi
          ? defaultExtraCols(dataset, axes.valueCol, supports.maxSeries)
          : [],
        ...columns,
        ...axes,
        title: followsColumns
          ? autoTitle(
              dataset,
              axes.xCol ?? columns.labelCol,
              axes.valueCol,
              type,
            )
          : chart.title,
      },
    });
  }
  set({ chart: createChartSpec(newId(), type, dataset, supports) });
}

export function updateChart(spec: ChartSpec) {
  const { dataset, chart } = state;
  if (!chart) return;
  // keep the auto title in sync with the chosen columns until the user edits it
  // charts with two number axes are titled after the x column, not the point names
  const named = (s: ChartSpec) => s.xCol ?? s.labelCol;
  const followsColumns =
    dataset &&
    chart.title ===
      autoTitle(dataset, named(chart), chart.valueCol, chart.type);
  const columnsChanged =
    spec.valueCol !== chart.valueCol || named(spec) !== named(chart);
  const title =
    dataset && followsColumns && columnsChanged
      ? autoTitle(dataset, named(spec), spec.valueCol, chart.type)
      : spec.title;
  set({ chart: { ...spec, id: chart.id, title } });
}

// Lets other parts of the app (e.g. the header's logout) know the editor has unsaved changes.
// Not persisted: it only describes the page that is open right now.
export function setUnsaved(unsaved: boolean) {
  if (state.unsaved === unsaved) return;
  state = { ...state, unsaved };
  emit();
}
