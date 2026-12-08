"use client";

import { originalChartData } from "@/lib/chartRows";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Icon } from "@/components/ui/Icon";
import { Dropdown } from "@/components/ui/Dropdown";
import { ChartGlyph } from "@/components/ui/ChartGlyph";
import { chartSize, DataChart, DEFAULT_OPTS, type Align, type ChartOpts, type DataKind } from "./DataChart";
import { colLetter, DataGrid } from "./DataGrid";
import { exportChart, exportCsv, type ExportFormat } from "@/lib/exportChart";
import { useServerSave } from "@/lib/saved-sync";
import { inferCols, toCsv, type Table } from "@/lib/readTable";
import { byFamily, isBarType, isRound, LIVE, NEEDS, type ChartType } from "@/lib/chartCatalog";
import { isPlus, isScaleKind, kindDefaults, noLegend, PLUS_UI, duplicateCountries, sankeyDropped, unknownCountries } from "./DataChartPlus";
import { canDraw, colKinds, lackOf, NO_COLS, plusData, plusDefaults, type Lack, type PlusCols, type PlusData } from "@/lib/chartColumns";
import { CHART_W, PAD_X } from "./chartKit";
import { startPage } from "@/content/pages";
import { holdPending, saveChart, useSession } from "@/lib/session";
import { editorStats, leaveEditor, markExported, markSaveRedirect, noteOption, openEditor, secondsSinceUpload, timeBucket, touchGroup, track } from "@/lib/track";

/**
 * EditorTool — 시작하기 마지막 단계의 편집 툴. 구성은 홈 첫 화면 앱 창(HeroAppMock), 겉모습은 토스 문법(메모 177~185):
 *  - 바탕: 토스 회색 작업 판(--color-canvas) 위에 흰 둥근 카드 — 테두리·그림자 없이 면 대비로만 구분
 *  - 위 막대: MAC 로고 | 파일 이름 · 가운데 '차트 | 데이터셋' 탭 · 저장(회색 면)·다운로드(보라)
 *  - 왼쪽: 데이터셋 + 차트 종류 28개(분류별, 팀 서비스 MAC Studio와 같은 목록) — 12/04 새 16종은 그 차트에 쓰는 칸만 더 보여요(lib/chartColumns)
 *  - 가운데: 차트 탭 = 차트 카드 + 요약 + 표 미리보기 / 데이터셋 탭 = 고칠 수 있는 표(DataGrid)
 *  - 오른쪽: 차트 설정(팀 서비스 편집 화면과 같은 항목) — 데이터 · 제목 · 색상 · 막대/선/조각 · 축 · 범례 · 글꼴 · 여백 · 데이터 출처.
 *    묶음마다 접고 펼 수 있어요(처음엔 데이터 · 제목만 펼침). 입력은 토스 회색 면 · 모서리 12 · 높이 44.
 * 저장은 서버가 없어 '회원 전용' 안내만, 다운로드는 브라우저 안에서 그림·CSV를 만들어요(lib/exportChart).
 * 들어올 때(메모 280): 예전 빛 번짐 전환 대신, 판이 하나씩 아래에서 올라와 쌓이며 툴이 돼요(.tool-build, 80ms 간격).
 */
export type Rect = { x: number; y: number; w: number; h: number };
const c = startPage.editor;
const pc = startPage.editor.plus;
export type Bg = (typeof c.bg.options)[number]["key"];

/**
 * 저장한 차트를 다시 열 때 이어서 보여 줄 편집 상태(12/05 MAC-Studio: 팀 저장 기능에 연결).
 * 저장할 때 그대로 담고(lib/session.ts → ChartSpec.editor), 열 때 그대로 되살려요. 없는 값은 처음 값으로 열어요.
 */
/** 저장·복원에 쓰는 편집 상태 한 덩어리(표 + 차트 설정) — 마이페이지 저장과 /start 새로고침 복원이 같이 써요 */
export type EditorSnapshot = {
  set: { name: string; head: string[]; rows: string[][] };
  chart: { kind: ChartType; title: string; value: number; values: number[]; label: number; cols?: PlusCols; state: Partial<SavedEditorState> };
  ids: { folderId?: string; chartId?: string };
  /** 열 유형(숫자 · 텍스트) — 새로고침 뒤에도 숫자 열에 잘못 넣은 칸 때문에 열이 텍스트로 바뀌지 않게(QA D-09) */
  types?: string[];
};

export type SavedEditorState = {
  opts: ChartOpts;
  bg: Bg;
  labelCol: number;
  valueCols: number[];
  errorCol: number;
  rowMode: "range" | "pick";
  rowFrom: number;
  rowTo: number;
  picked: number[];
  sort: number;
  count: string;
  /** 같은 항목 이름이 반복될 때: 0 합계 · 1 평균 · 2 그대로(QA D-06) */
  merge?: number;
};
const BG: Record<Bg, string> = { white: "var(--color-bg-primary)", grey: "var(--color-grey-50)", violet: "var(--color-violet-50)" };
const BG_SWATCH: Record<Bg, string> = { white: "bg-bg-primary", grey: "bg-grey-50", violet: "bg-violet-50" };
const ALIGNS: Align[] = ["left", "center", "right"];
const num = (v: string) => Number((v ?? "").replace(/,/g, ""));
const fmt = (v: number) => (Number.isFinite(v) ? (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("ko-KR") : String(Math.round(v * 100) / 100)) : "—");
// 색 고르기 창의 처음 색: 차트 색 토큰(--color-chart-N, 밝은·어두운 모드 같은 값)을 화면에서 한 번 읽어 기억해요
// (input[type=color]는 #rrggbb만 받아요). 값이 바뀌지 않는 저장소라 구독은 하지 않아요.
const hexCache = new Map<string, string>();
const chartHex = (color: string) => {
  const hit = hexCache.get(color);
  if (hit) return hit;
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--color-chart-${color}`).trim();
  if (!/^#[0-9a-f]{6}$/i.test(v)) return ""; // 아직 못 읽었으면 다음 그리기 때 다시 읽어요
  hexCache.set(color, v);
  return v;
};
const noSubscribe = () => () => {};


/* ── 설정 칸 부품(토스 입력 문법: 회색 면 · 모서리 12 · 높이 44) ── */
const CONTROL = "h-11 w-full rounded-md bg-(--color-canvas) px-3.5 text-body-md text-text-primary outline-none transition-colors placeholder:text-text-tertiary hover:bg-(--color-canvas-strong) focus-visible:ring-2 focus-visible:ring-violet-400";
// 글자 폭이 차트 가로(960)를 넘어 말줄임되지 않도록 글자 크기에 맞춰 입력 글자 수를 제한(한글 한 글자 ≈ 글자 크기 px)
const textMax = (size: number) => Math.max(1, Math.floor((CHART_W - PAD_X * 2) / size));
function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="block">
      <span className="text-body-sm text-text-secondary">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1.5 text-caption text-text-tertiary">{hint}</p>}
    </div>
  );
}
function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center justify-between py-1.5 text-left">
      <span className="text-body-md text-text-primary">{label}</span>
      <span className={`relative h-6 w-10 shrink-0 rounded-pill transition-colors duration-200 ${on ? "bg-bg-brand" : "bg-(--color-canvas-strong)"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-(--color-control-knob) transition-transform duration-200 ease-[var(--ease-out-soft)] ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
      </span>
    </button>
  );
}
function Slider({ label, value, min, max, step = 1, unit = "", ends, hint, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; ends?: string[]; hint?: string; onChange: (v: number) => void }) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-center justify-between text-body-sm text-text-secondary">
        {label}
        <span className="font-semibold tabular-nums text-text-primary">
          {value}
          {unit}
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mac-range mt-1" style={{ "--p": `${p}%` } as CSSProperties} />
      {ends && (
        <span aria-hidden className="mt-1 flex justify-between text-caption text-text-tertiary">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </span>
      )}
      {hint && <span className="mt-1 block text-caption text-text-tertiary">{hint}</span>}
    </label>
  );
}
function Segmented<T extends string | number>({ label, value, options, onChange }: { label?: string; value: T; options: { value: T; label: ReactNode; aria?: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div>
      {label && <span className="text-body-sm text-text-secondary">{label}</span>}
      <div className={`${label ? "mt-1.5" : ""} grid gap-1 rounded-md bg-(--color-canvas) p-1`} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }} role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={value === o.value}
            aria-label={o.aria}
            title={o.aria}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-sm text-body-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              value === o.value ? "bg-bg-primary text-text-primary" : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
function Check({ label, on, onChange, disabled }: { label: string; on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="flex w-full items-center gap-3 rounded-md px-1 py-2 text-left transition-colors hover:bg-(--color-canvas) disabled:cursor-not-allowed disabled:opacity-40"
    >
      <span className={`flex size-5 shrink-0 items-center justify-center rounded-xs transition-colors ${on ? "bg-bg-brand text-text-on-brand" : "bg-(--color-canvas-strong)"}`}>
        {on && (
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden fill="currentColor">
            <path d="M4.6 8.9 1.7 6a.9.9 0 0 1 1.3-1.3l1.6 1.7 4.3-4.4A.9.9 0 0 1 10.2 3.3L4.6 8.9Z" />
          </svg>
        )}
      </span>
      <span className="min-w-0 flex-1 truncate text-body-md text-text-primary">{label}</span>
    </button>
  );
}
/** 접고 펴는 설정 묶음(토스 목록 문법: 굵은 제목 + 오른쪽 화살표) */
function Group({ title, open, onToggle, onUse, mask, children }: { title: string; open: boolean; onToggle: () => void; onUse?: () => void; mask?: boolean; children: ReactNode }) {
  return (
    <section className="border-t border-(--color-canvas) first:border-t-0">
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center justify-between py-4 text-left">
        <span className="text-body-md font-bold text-text-primary">{title}</span>
        <Icon name="chevronDown" size={20} className={`text-icon-secondary transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div onClickCapture={onUse} onChangeCapture={onUse} data-clarity-mask={mask ? "True" : undefined} className="flex flex-col gap-4 pb-6">
          {children}
        </div>
      )}
    </section>
  );
}

/** 항목 열 고르기(값이 80% 이상 채워진 텍스트 열 중): ① 값이 겹치지 않고 짧은(평균 16자 이하) 열 ② 값이 겹치지 않는 열 ③ 가장 짧은 열 */
function pickLabel(table: Table, textCols: number[]) {
  const all = textCols.map((i) => {
    const vals = table.rows.map((r) => r[i]).filter(Boolean);
    return { i, filled: vals.length / (table.rows.length || 1), avg: vals.reduce((n, v) => n + v.length, 0) / (vals.length || 1), uniq: vals.length > 1 && new Set(vals).size === vals.length };
  });
  const st = all.filter((x) => x.filled >= 0.8);
  const pool = st.length ? st : all;
  return (pool.find((x) => x.uniq && x.avg <= 16) ?? pool.find((x) => x.uniq) ?? [...pool].sort((a, b) => a.avg - b.avg)[0])?.i ?? textCols[0] ?? 0;
}
const stripNo = (s: string) => s.replace(/^\s*\d+\.\s*/, "");

export function EditorTool({
  table: source,
  initialKind,
  onRepick,
  onRemoveFile,
  onNewFile,
  initialValueCol,
  initialTitle = "",
  backLabel,
  initialCols,
  initialState,
  folderId,
  chartId,
  onFolder,
  onSnapshot,
}: {
  table: Table;
  initialKind: DataKind;
  onRepick: () => void;
  /** 메모 221: 데이터셋 줄의 X(시작하기에서만 — 올린 파일을 지우고 처음 단계로) */
  onRemoveFile?: () => void;
  onNewFile: () => void;
  /** 마이페이지에서 저장한 차트를 열 때: 값 열 · 제목 · 돌아가기 버튼 이름 */
  initialValueCol?: number;
  initialTitle?: string;
  backLabel?: string;
  /** 12/04 새 16종 저장 차트: 저장할 때 고른 열(항목 · 값 · 가로축 · 크기 · 날짜 · 도착 · 묶음) */
  initialCols?: { labelCol: number; valueCols: number[]; cols: PlusCols };
  /** 12/05 저장한 차트: 저장할 때의 편집 상태(옵션 · 배경 · 열 · 행 범위 · 정렬 · 개수) */
  initialState?: Partial<SavedEditorState>;
  /** 마이페이지에서 연 폴더·차트 id(QA S-06 · S-09) — 저장하면 이 폴더의 이 차트를 고쳐요. /start에서는 처음 저장할 때 만들어져요 */
  folderId?: string;
  chartId?: string;
  /** 처음 저장해 폴더가 만들어지면 알려요(같은 파일을 다시 저장할 때 같은 폴더에 쌓이게) */
  onFolder?: (id: string) => void;
  /** 편집 상태가 바뀌고 0.5초 뒤 알려요(/start가 새로고침에 대비해 임시 보관 — QA E-01) */
  onSnapshot?: (s: EditorSnapshot) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  // 파일 이름·차트 제목은 aria-label 대신 마스킹한 글자를 가리켜 읽어요(Clarity는 aria-label을 그대로 보내요)
  const uid = useId();
  // 메모 280: 들어올 때 판이 하나씩 올라와 쌓이며 툴이 돼요(위 막대 → 왼쪽 → 차트 → 요약 3칸 → 표 → 설정). 다 쌓인 뒤부터 탭 전환 움직임
  const build = (i: number) => ({ className: "tool-build", style: { "--b": i } as CSSProperties });
  const [built, setBuilt] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setBuilt(true), 1400);
    return () => window.clearTimeout(t);
  }, []);
  // Analytics (lib/track): editor_open once, then the settings groups touched in this session,
  // editor_leave once when this screen goes away (another page, '차트 다시 고르기', closing or reloading the tab)
  const opened = useRef({ kind: initialKind, from: backLabel ? "mypage" : "start", restored: !backLabel && !!initialState });
  const kindNow = useRef(initialKind);
  useEffect(() => {
    openEditor({ chart_type: opened.current.kind, from: opened.current.from, restored: opened.current.restored });
    const unload = () => leaveEditor(kindNow.current, true);
    window.addEventListener("pagehide", unload);
    return () => {
      window.removeEventListener("pagehide", unload);
      leaveEditor(kindNow.current);
    };
  }, []);

  /* 표(데이터셋 탭에서 고치면 바뀌어요) */
  const [data, setData] = useState<Table>(source);
  // QA D-09: 이미 숫자 열인 열은 칸을 고쳐도 숫자 열로 둬요(잘못 넣은 칸만 표에서 빨갛게 보이고 차트에서 빠져요). 새로 생긴 열만 다시 판정해요
  const editData = (names: string[], rows: string[][]) =>
    setData((d) => {
      const inferred = inferCols(names, rows);
      const cols = inferred.map((col, i) => (d.cols[i]?.type === "number" ? { ...col, type: "number" as const } : col));
      return { ...d, cols, rows, total: rows.length };
    });
  const textCols = useMemo(() => data.cols.map((col, i) => (col.type === "text" ? i : -1)).filter((i) => i >= 0), [data]);
  const numCols = useMemo(() => data.cols.map((col, i) => (col.type === "number" ? i : -1)).filter((i) => i >= 0), [data]);
  const posCols = useMemo(() => numCols.filter((i) => data.rows.every((r) => r[i] === "" || num(r[i]) >= 0) && data.rows.some((r) => num(r[i]) > 0)), [numCols, data]);
  const ck = useMemo(() => colKinds(data), [data]);
  const can = (k: ChartType) => (isPlus(k) ? canDraw(k, ck) : NEEDS[k].positive ? posCols.length > 0 : numCols.length > 0);
  const lackText = (l: Lack) => ({ "": "", pair: startPage.pick.needPair, positive: startPage.pick.needPositive, two: startPage.pick.needTwo, three: startPage.pick.needThree, dates: startPage.pick.needDates, flow: startPage.pick.needFlow, map: startPage.pick.needMap })[l];

  const [tab, setTab] = useState<"chart" | "data">("chart");
  const [kind, setKind] = useState<ChartType>(initialKind);
  const need = NEEDS[kind];
  // 12/04 새 16종으로 열면 그 차트에 맞는 열을 처음부터 골라 둬요(저장한 차트는 저장한 열 그대로)
  const [initPlus] = useState(() => (isPlus(initialKind) ? (initialCols ?? plusDefaults(initialKind, source, colKinds(source), (cols) => pickLabel(source, cols))) : null));
  const [labelCol, setLabelCol] = useState(() => initialState?.labelCol ?? initPlus?.labelCol ?? pickLabel(source, textCols.length ? textCols : [0]));
  const [valueCols, setValueCols] = useState<number[]>(() => {
    if (initialState?.valueCols?.length) return initialState.valueCols;
    if (initPlus) return initPlus.valueCols;
    // QA D-06: 1, 2, 3…처럼 모두 다른 연속 정수 열(번호·id)은 값 열 기본값에서 빼요(다른 열이 없으면 그대로)
    const idLike = (ci: number) => {
      const v = data.rows.map((r) => num(r[ci]));
      return v.length >= 3 && v.every((x, i) => Number.isInteger(x) && (i === 0 || x === v[i - 1] + 1));
    };
    const pool = NEEDS[initialKind].positive ? posCols : numCols;
    const first = initialValueCol ?? (pool.find((i) => !idLike(i)) ?? pool[0]);
    const rest = numCols.filter((i) => i !== first);
    return first === undefined ? [] : [first];
  });
  // 오차 열 추측: 이름이 오차 · 표준편차처럼 보이는 열 → 없으면 값의 절반 이하인 열(뒤에서부터) → 없으면 -1(선택 안 함)
  // 12/03 QA: 응답 수(200대)가 만족도(4점대)의 오차로 잡히던 문제. 12/03 사용자: 시작하기에서 오차 막대를 고르면 처음부터 오차가 없어
  // 일반 막대처럼 보이던 문제 → 처음 열 때도 같은 규칙으로 골라요
  const guessErr = (lc: number, v: number) => {
    const choices = numCols.filter((i) => i !== lc && i !== v);
    const byName = choices.find((i) => /오차|편차|표준|±|\bsd\b|\bse\b|std|err/i.test(data.cols[i]?.name ?? ""));
    // QA C-07: 이름으로 못 찾으면 고르지 않아요(상관없는 열이 오차로 잡혀 ±340 같은 의미 없는 오차가 그려지던 문제)
    return byName ?? -1;
  };
  const [errorCol, setErrorCol] = useState(() => initialState?.errorCol ?? (NEEDS[initialKind].error ? guessErr(labelCol, valueCols[0] ?? -1) : -1));
  const [cols, setCols] = useState<PlusCols>(() => initPlus?.cols ?? NO_COLS);
  const setCol = (k: keyof PlusCols, v: number) => setCols((p) => ({ ...p, [k]: v }));
  // 바 차트 레이스: 보여 줄 시점(null = 마지막) · 재생 중
  const [frame, setFrame] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [rowMode, setRowMode] = useState<"range" | "pick">(initialState?.rowMode ?? "range");
  const [rowFrom, setRowFrom] = useState(initialState?.rowFrom ?? 1);
  const [rowTo, setRowTo] = useState(initialState?.rowTo ?? source.rows.length);
  const [picked, setPicked] = useState<Set<number>>(() => new Set(initialState?.picked ?? source.rows.map((_, i) => i)));
  const [sort, setSort] = useState(initialState?.sort ?? 0);
  const [count, setCount] = useState(initialState?.count ?? "");
  const [merge, setMerge] = useState(initialState?.merge ?? 0);
  const [title, setTitle] = useState(initialTitle);
  const { session } = useSession();
  const [opts, setOpts] = useState<ChartOpts>(() => {
    const start: ChartOpts = isPlus(initialKind)
      ? { ...DEFAULT_OPTS, ...kindDefaults(initialKind), legend: !!NEEDS[initialKind].legend && !noLegend(initialKind), legendPos: initialKind === "sunburst" ? "right" : "top" }
      : { ...DEFAULT_OPTS, legend: !!NEEDS[initialKind].legend && (isRound(initialKind) || !!NEEDS[initialKind].multi), legendPos: isRound(initialKind) ? "right" : "top" };
    // 저장한 차트: 저장한 옵션을 덮어써요(나중에 생긴 옵션은 처음 값 그대로)
    return initialState?.opts ? { ...start, ...initialState.opts } : start;
  });
  const [bg, setBg] = useState<Bg>(initialState?.bg ?? "white");
  const [open, setOpen] = useState<Record<string, boolean>>({ data: true, title: true });
  const [pop, setPop] = useState<"" | "save" | "export">("");
  const [exportTab, setExportTab] = useState<0 | 1>(0);
  const [format, setFormat] = useState<ExportFormat>("PNG");
  const [dpi, setDpi] = useState(300);
  const [fileName, setFileName] = useState("");
  const [saved, setSaved] = useState("");
  // 사람이 바꾼 설정만 세요(lib/track noteOption — 정해 둔 옵션 이름과 고른 값, 글자 입력은 'custom'만)
  const set = <K extends keyof ChartOpts>(k: K, v: ChartOpts[K]) => {
    if (opts[k] !== v) noteOption(k, v, kind);
    setOpts((o) => ({ ...o, [k]: v }));
  };
  // 색 고르기 창의 처음 색 = 지금 고른 기본색(위 chartHex)
  const pickerStart = useSyncExternalStore(noSubscribe, () => chartHex(String(opts.color)), () => "");
  const toggle = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));

  // 표 길이가 바뀌면 행 범위를 맞춰요
  const n = data.rows.length;
  const from = Math.min(Math.max(1, rowFrom), Math.max(1, n));
  const to = Math.min(Math.max(from, rowTo), n);

  /* 값 열: 차트 종류에 맞게(음수 안 되는 차트는 0 이상 열만) */
  const valueChoices = (need.positive ? posCols : numCols).filter((i) => i !== labelCol);
  const chosen = valueCols.filter((i) => valueChoices.includes(i));
  const maxCols = need.max ?? 8;
  const vcs = chosen.length ? (need.multi ? chosen.slice(0, maxCols) : [chosen[0]]) : valueChoices.slice(0, 1);
  const vc = vcs[0] ?? -1;
  const errChoices = numCols.filter((i) => i !== labelCol && i !== vc);
  const ec = errChoices.includes(errorCol) ? errorCol : -1;

  /* 기존 12종끼리 바꾸기(원래 코드 그대로) — from에서 k로, from에서 보던 열 기준 */
  const switchOriginal = (from: ChartType, k: ChartType, at: { vc: number; vcs: number[]; labelCol: number; ec: number }) => {
    setKind(k);
    if (NEEDS[k].multi && at.vcs.length < 2) setValueCols([at.vc, ...numCols.filter((i) => i !== at.vc && i !== at.labelCol)].filter((i) => i >= 0).slice(0, Math.max(2, at.vcs.length)));
    // 원형·도넛은 범례를 오른쪽 목록으로(기존 디자인), 막대·선으로 돌아오면 위로
    if (isRound(k) && !isRound(from)) setOpts((o) => ({ ...o, legend: true, legendPos: "right" }));
    else if (!isRound(k) && isRound(from)) setOpts((o) => ({ ...o, legendPos: "top", legend: !!NEEDS[k].multi }));
    else if (NEEDS[k].multi && !NEEDS[from].multi) setOpts((o) => ({ ...o, legend: true }));
    if (NEEDS[k].error && at.ec < 0) {
      const guess = guessErr(at.labelCol, at.vc);
      if (guess >= 0) setErrorCol(guess);
    }
  };
  // 12/04 기존 12종 → 새 16종으로 갈 때 그때의 열 · 범례 · 눈금을 기억했다가, 기존 12종으로 돌아오면 그대로 되돌려요
  // (산점도 · 버블처럼 열을 새로 고르는 차트에 들렀다 와도 막대 · 선은 원래 보던 열 그대로)
  const back = useRef<{ kind: ChartType; labelCol: number; valueCols: number[]; at: { vc: number; vcs: number[]; labelCol: number; ec: number }; opts: Pick<ChartOpts, "legend" | "legendPos" | "ticks" | "axisTitle"> } | null>(null);
  const pick = (k: ChartType) => {
    if (!can(k)) return;
    if (k !== kind) track("chart_switch", { from: kind, to: k });
    // 12/04 새 16종으로(또는 새 16종에서) 바꿀 때: 그 차트에 맞는 열 · 옵션으로. 떠나는 차트가 켠 눈금 · 축 제목은 원래대로
    if (isPlus(k) || isPlus(kind)) {
      const undo = Object.fromEntries(Object.keys(kindDefaults(kind)).map((key) => [key, DEFAULT_OPTS[key as keyof ChartOpts]])) as Partial<ChartOpts>;
      setFrame(null);
      setPlaying(false);
      if (isPlus(k)) {
        if (!isPlus(kind)) back.current = { kind, labelCol, valueCols, at: { vc, vcs, labelCol, ec }, opts: { legend: opts.legend, legendPos: opts.legendPos, ticks: opts.ticks, axisTitle: opts.axisTitle } };
        const d = plusDefaults(k, data, ck, (cs) => pickLabel(data, cs));
        setLabelCol(d.labelCol);
        if (d.valueCols.length) setValueCols(d.valueCols);
        setCols(d.cols);
        setKind(k);
        setOpts((o) => ({
          ...o,
          ...undo,
          ...kindDefaults(k),
          legend: !!NEEDS[k].legend && !noLegend(k),
          legendPos: k === "sunburst" ? "right" : o.legendPos === "right" && (isRound(kind) || kind === "sunburst" || isScaleKind(k)) ? "top" : o.legendPos,
        }));
        return;
      }
      const b = back.current;
      back.current = null;
      if (b) {
        // 들르기 전 상태로 되돌린 뒤, 그 차트에서 k로 바꾼 것과 똑같이
        setLabelCol(b.labelCol);
        setValueCols(b.valueCols);
        setOpts((o) => ({ ...o, ...b.opts }));
        switchOriginal(b.kind, k, b.at);
        return;
      }
      // 새 16종으로 처음 연 편집 → 기존 12종: 범례는 처음 열 때와 같은 규칙(원형 · 도넛은 오른쪽, 여러 계열이면 위)
      setKind(k);
      setOpts((o) => ({ ...o, ...undo, legend: !!NEEDS[k].legend && (isRound(k) || !!NEEDS[k].multi), legendPos: isRound(k) ? "right" : "top" }));
      if (NEEDS[k].multi && vcs.length < 2) setValueCols([vc, ...numCols.filter((i) => i !== vc && i !== labelCol)].filter((i) => i >= 0).slice(0, Math.max(2, vcs.length)));
      if (NEEDS[k].error && ec < 0) {
        const guess = guessErr(labelCol, vc);
        if (guess >= 0) setErrorCol(guess);
      }
      return;
    }
    switchOriginal(kind, k, { vc, vcs, labelCol, ec });
  };

  // 화면 뒤 스크롤 막기 · Esc로 열린 창 닫기
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPop("");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const inChart = (r: number) => (rowMode === "range" ? r >= from - 1 && r <= to - 1 : picked.has(r));
  const onRowClick = (r: number, shift: boolean) => {
    if (rowMode === "pick") {
      setPicked((p) => {
        const next = new Set(p);
        if (next.has(r)) next.delete(r);
        else next.add(r);
        return next;
      });
      return;
    }
    if (shift) setRowTo(Math.max(r + 1, from));
    else {
      setRowFrom(r + 1);
      if (to < r + 1) setRowTo(n);
    }
  };

  /* 차트에 들어갈 값 */
  // 같은 열을 고른 새 배열이면 다시 계산하지 않아요(열 번호를 글자로 묶어 비교)
  const vcsKey = vcs.join(",");
  const chartData = useMemo<PlusData & { errors?: number[] }>(() => {
    const vcs = vcsKey === "" ? [] : vcsKey.split(",").map(Number);
    // 12/04 새 16종: 팀 서비스와 같은 규칙으로 정리(lib/chartColumns) — 기존 12종은 아래 원래 코드 그대로
    if (isPlus(kind)) return plusData(data, kind, data.rows.filter((_, i) => inChart(i)), labelCol, vcs, cols, sort, Number(count) > 0 ? Number(count) : 0);
    return originalChartData({ kind, rows: data.rows, names: data.cols.map((col) => col.name), labelCol, vc, vcs, ec, sort, count, merge, inChart });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, vcsKey, vc, ec, labelCol, sort, count, merge, kind, rowMode, from, to, picked, cols]);

  // 바 차트 레이스 재생: 0.7초마다 다음 시점(팀 서비스와 같은 박자), 끝에 닿으면 멈춰요
  const frames = chartData.labels.length;
  const shownFrame = Math.min(frame ?? frames - 1, Math.max(0, frames - 1));
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setFrame((f) => {
        const now = f ?? frames - 1;
        if (now >= frames - 1) {
          setPlaying(false);
          return now;
        }
        return now + 1;
      });
    }, 700);
    return () => window.clearInterval(timer);
  }, [playing, frames]);
  const togglePlay = () => {
    if (!playing && shownFrame >= frames - 1) setFrame(0);
    setPlaying(!playing);
  };

  const valueName = data.cols[vc]?.name ?? "";
  const labelName = data.cols[labelCol]?.name ?? "";
  // 여러 계열이면 계열 이름을 모아서(12/02 QA: 3개 계열인데 첫 계열 이름만 제목이 되던 문제) — '월별 검색·광고·추천', 4개부터 '월별 검색 외 3개'
  const seriesNames = vcs.map((ci) => stripNo(data.cols[ci]?.name ?? "").replace(/\(.*\)$/, "").trim());
  const many = need.multi && vcs.length > 1;
  const shortMany = `${labelName}별 ${seriesNames[0]} 외 ${vcs.length - 1}개`;
  const pair = many ? (vcs.length <= 3 ? `${labelName}별 ${seriesNames.join("·")}` : shortMany) : `${labelName}별 ${valueName}`;
  // 12/04 새 16종 기본 제목 = 팀 서비스와 같은 규칙(히스토그램 · 밀도 '점수 분포', 간트 '작업별 일정' …). 상자 · 히트맵 · 트리맵처럼 나머지는 기존 '항목별 값'
  const tt = pc.titles;
  const plusTitle = !isPlus(kind)
    ? null
    : kind === "corr"
      ? tt.corr
      : need.map
        ? tt.map(valueName)
        : need.race
          ? tt.race(labelName)
          : need.flow
            ? tt.flow(valueName)
            : need.dates
              ? tt.dates(labelName)
              : kind === "histogram" || kind === "density"
                ? tt.spread(valueName)
                : need.xy
                  ? tt.xy(data.cols[cols.x]?.name ?? "", valueName)
                  : null;
  const defaultTitle = plusTitle ?? (pair.length <= 24 ? pair : many ? shortMany : stripNo(valueName));
  const chartTitle = title || defaultTitle;
  /** 저장할 내용(표 + 차트 설정 요약) — 회원은 바로 저장, 비회원은 로그인하러 가는 동안 맡겨 둬요 */
  const chartPayload = () => ({
    set: { name: data.name, head: data.cols.map((col) => col.name), rows: data.rows },
    chart: {
      kind,
      title: chartTitle,
      value: vcs[0] ?? 1,
      values: vcs,
      label: labelCol,
      ...(isPlus(kind) ? { cols } : {}),
      // 12/05: 다시 열 때 그대로 이어지게 편집 상태도 함께 저장해요(고른 행 목록은 '직접 선택'일 때만 — 큰 표에서 서버 figure 1MB 한도를 넘지 않게)
      state: { opts, bg, labelCol, valueCols: vcs, errorCol, rowMode, rowFrom, rowTo, ...(rowMode === "pick" ? { picked: [...picked] } : {}), sort, count, merge } satisfies Partial<SavedEditorState>,
    },
  });
  // 12/05: 저장 공간이 넘치거나 브라우저에 못 쓰면 '저장했어요' 대신 이유를 보여 줘요
  const ids = useRef<{ folderId?: string; chartId?: string }>({ folderId, chartId });
  const srv = useServerSave();
  const [saveFail, setSaveFail] = useState<"" | "full" | "failed">("");
  // asNew: keep the folder but drop the chart id, so this adds a chart instead of editing the saved one
  const keepChart = (asNew = false) => {
    const p = chartPayload();
    const r = saveChart(p.set, p.chart, asNew ? { folderId: ids.current.folderId } : ids.current);
    track("save_chart", { ok: r.ok, reason: r.ok ? undefined : r.reason, chart_type: kind });
    if (r.ok) {
      if (!ids.current.folderId) onFolder?.(r.folderId);
      ids.current = { folderId: r.folderId, chartId: r.chartId };
    }
    setSaveFail(r.ok ? "" : r.reason === "storage-full" ? "full" : "failed");
  };
  // Not signed in: the chart is held, then saved right after login / sign-up
  const holdChart = (to: "login" | "signup") => () => {
    track("save_redirect", { to, chart_type: kind });
    markSaveRedirect();
    holdPending(chartPayload());
  };
  const used = (group: string) => () => touchGroup(group, kind);
  useEffect(() => {
    if (!onSnapshot) return;
    const t = window.setTimeout(() => onSnapshot({ ...chartPayload(), ids: ids.current, types: data.cols.map((col) => col.type) }), 500);
    return () => window.clearTimeout(t);
  });
  const stats = useMemo(() => {
    // QA C-02: 단위가 다른 열을 더하면 뜻 없는 값이 되므로 첫 계열 기준으로 요약해요
    const v = (chartData.series[0]?.values ?? []).filter(Number.isFinite);
    const sum = v.reduce((s, x) => s + x, 0);
    return { count: v.length, avg: v.length ? sum / v.length : NaN, max: v.length ? v.reduce((a, b) => (b > a ? b : a), -Infinity) : NaN };
  }, [chartData]);
  // 같은 항목 이름이 반복되는 표에서만 합치기 선택을 보여줘요(QA D-06)
  const mergeable = (kind === "bar" || kind === "pie" || kind === "donut" || kind === "pareto") && new Set(data.rows.map((r) => r[labelCol] ?? "")).size < data.rows.length;
  const size = chartSize(opts);
  const rowsText = rowMode === "range" ? (from === 1 && to === n ? `${c.grid2.rowsAll} ${n}${c.grid2.rowsUnit}` : `${from}~${to}${c.grid2.rowsUnit}`) : `${picked.size}${c.grid2.rowsUnit}`;
  const summary = `${rowsText} · ${c.grid2.labelCol} ${colLetter(labelCol)}${c.grid2.colUnit} · ${c.grid2.valueCol} ${vcs.map(colLetter).join(", ")}${c.grid2.colUnit}`;

  const baseName = (fileName || chartTitle || "chart").replace(/[\\/:*?"<>|]/g, "_");
  // 다운로드: 누르면 export_start(시도), 파일을 만들어 내보내면 export_chart(완료), 만들다 실패하면 export_fail
  const download = async () => {
    const fmt = exportTab === 1 ? "CSV" : format;
    const res = exportTab === 1 ? undefined : dpi;
    track("export_start", { format: fmt, dpi: res, chart_type: kind });
    const done = () => {
      markExported();
      const sec = secondsSinceUpload();
      track("export_chart", { format: fmt, dpi: res, chart_type: kind, member: !!session, ...editorStats(), seconds_since_upload: sec, time_bucket: timeBucket(sec) });
    };
    if (exportTab === 1) {
      // QA X-04: 표를 내려받는 파일 이름은 차트 제목이 아니라 데이터셋 이름 기준
      setSaved(exportCsv(toCsv(data.cols.map((col) => col.name), data.rows), (data.name || baseName).replace(/\.[^.]+$/, "").replace(/[\/:*?"<>|]/g, "_")));
      done();
      return;
    }
    if (!svg.current) {
      track("export_fail", { format: fmt, error_type: "no_chart" });
      return;
    }
    try {
      setSaved(await exportChart(svg.current, format, baseName, size.w, size.h, dpi));
      done();
    } catch (e) {
      // 오류 종류만(lib/exportChart가 던지는 svg · canvas · blob), 오류는 원래처럼 그대로 올려요
      track("export_fail", { format: fmt, error_type: e instanceof Error && /^(svg|canvas|blob)$/.test(e.message) ? e.message : "other" });
      throw e;
    }
  };

  const colOptions = (idx: number[]) => idx.map((i) => ({ value: i, label: data.cols[i].name }));
  const btn = "inline-flex h-10 items-center gap-1.5 rounded-md px-4 text-body-sm font-semibold transition-colors";
  const sheet = "absolute right-5 top-full z-20 mt-2 w-[22rem] max-w-[calc(100vw-2.5rem)] rounded-xl border border-(--color-canvas-strong) bg-bg-primary p-6";
  const bars = isBarType(kind);
  const lineish = kind === "line" || kind === "area" || kind === "stackArea";
  const round = isRound(kind);
  const multiColor = !!need.multi || round;
  // 12/04 새 16종: 그 차트에 쓰는 설정만(DataChartPlus PLUS_UI) · 항목 열 이름도 차트에 맞게(팀 서비스와 같은 이름)
  const ui = isPlus(kind) ? PLUS_UI[kind] : null;
  const shapeTitle = ui ? (ui.shape === "bar" ? c.groups.bar : ui.shape === "line" ? c.groups.line : ui.shape === "round" ? c.groups.round : pc.shapes[ui.shape]) : bars ? c.groups.bar : lineish ? c.groups.line : c.groups.round;
  const labelTitle = !ui ? c.label : need.flow ? pc.label.flow : need.dates ? pc.label.dates : need.map ? pc.label.map : need.race ? pc.label.race : need.obs === "grouped" ? pc.label.grouped : need.obs === "points" ? pc.label.points : c.label;
  const plusReady = !need.dates || (cols.start >= 0 && cols.end >= 0);
  // 그릴 값이 없어 안내 문구만 보이는 상태(행을 다 뺐거나 필요한 열이 없을 때) — 그 상태가 될 때마다 한 번
  const drawable = chartData.labels.length > 0 && (isPlus(kind) ? plusReady && (need.dates || vc >= 0) : vc >= 0);
  const emptyReason = drawable ? "" : chartData.labels.length === 0 ? "no_rows" : !plusReady ? "no_dates" : "no_value_col";
  useEffect(() => {
    kindNow.current = kind;
    if (emptyReason) track("chart_empty", { chart_type: kind, reason: emptyReason });
  }, [emptyReason, kind]);
  const unknown = need.map ? unknownCountries(chartData.labels) : [];
  // QA ②: 값 열을 여러 개 고른 차트에서 열마다 크기(중앙값)가 10배 넘게 다르면 작은 쪽이 보이지 않아요
  const unitMix = useMemo(() => {
    if (!need.multi || ["stack100", "heatmap", "corr"].includes(kind) || chartData.series.length < 2) return false;
    const mids = chartData.series
      .map((s) => s.values.filter(Number.isFinite).map(Math.abs).sort((a, b) => a - b))
      .filter((v) => v.length > 0)
      .map((v) => v[Math.floor(v.length / 2)]);
    const lo = Math.min(...mids);
    return mids.length >= 2 && lo > 0 && Math.max(...mids) / lo > 10;
  }, [chartData, kind, need.multi]);
  const dupes = need.map ? duplicateCountries(chartData.labels) : [];
  // QA C-10: 생키에서 그릴 수 없어 뺀 흐름을 알려 줘요
  const dropped = kind === "sankey" ? sankeyDropped(chartData.labels, chartData.targets ?? [], chartData.series[0]?.values ?? []) : [];

  return (
    <div role="dialog" aria-modal="true" aria-labelledby={`${uid}dialog`} className="tool-in fixed inset-0 z-(--z-editor) flex flex-col bg-(--color-canvas) text-body-sm text-text-primary">
      {/* 위 막대 */}
      <header style={build(0).style} className="tool-build relative z-30 flex h-16 shrink-0 items-center justify-between gap-3 bg-bg-primary px-4 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:gap-4 md:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" aria-label="MAC 홈" className="inline-flex shrink-0">
            <Logo className="h-6 w-auto" />
          </Link>
          <span aria-hidden className="hidden h-5 w-px shrink-0 bg-(--color-canvas-strong) md:block" />
          {/* 메모 256: 파일 이름 아래 '행 · 차트 종류' 줄 삭제 */}
          <span data-clarity-mask="True" className="hidden min-w-0 truncate text-title-sm font-bold md:block">{data.name}</span>
        </div>
        {/* 가운데: 차트 | 데이터셋 */}
        <div className="grid grid-cols-2 gap-1 rounded-md bg-(--color-canvas) p-1" role="tablist" aria-label={c.tabsLabel}>
          {(["chart", "data"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`h-9 whitespace-nowrap rounded-sm px-3 text-body-sm font-semibold transition-colors md:px-5 ${tab === t ? "bg-bg-primary text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              {c.tabs[t]}
            </button>
          ))}
        </div>
        <div className="flex min-w-0 items-center justify-end gap-2">
          {/* 메모 222: '차트 다시 선택'은 빼요(왼쪽 차트 종류로 바로 바꿔요) — 마이페이지에서 열었을 때의 '마이페이지로'만 */}
          {backLabel && (
            <button type="button" onClick={onRepick} className="hidden h-10 items-center gap-1.5 rounded-md px-4 text-body-sm font-semibold text-text-secondary transition-colors hover:bg-(--color-canvas) hover:text-text-primary xl:inline-flex">
              {backLabel}
            </button>
          )}
          <button type="button" aria-label={c.save} aria-expanded={pop === "save"} onClick={() => { if (pop !== "save") track("save_click", { member: !!session, chart_type: kind }); if (pop !== "save" && session) keepChart(); setPop(pop === "save" ? "" : "save"); }} className={`${btn} bg-(--color-canvas) text-text-primary hover:bg-(--color-canvas-strong)`}>
            <Icon name="folder" size={16} className="text-icon-secondary" />
            <span className="hidden sm:inline">{c.save}</span>
          </button>
          <button
            type="button"
            aria-label={c.download}
            aria-expanded={pop === "export"}
            onClick={() => {
              if (pop !== "export") track("export_open", { chart_type: kind });
              setSaved("");
              setPop(pop === "export" ? "" : "export");
            }}
            className={`${btn} bg-gradient-brand text-text-on-brand hover:bg-right`}
          >
            <Icon name="download" size={16} />
            <span className="hidden sm:inline">{c.download}</span>
          </button>
        </div>

        {pop && <button type="button" aria-label={c.export.close} className="fixed inset-0 z-10 cursor-default" onClick={() => setPop("")} />}
        {pop === "save" && (
          <div role="dialog" aria-label={c.save} className={sheet}>
            {session ? (
              /* 로그인한 상태: 누르는 순간 마이페이지 데이터셋 폴더에 저장돼요(lib/session) */
              saveFail ? (
                <p role="alert" className="text-body-md font-semibold text-status-error">
                  {saveFail === "full" ? c.saveFull.title : c.saveFailed}
                  {saveFail === "full" && <span className="mt-1.5 block text-body-sm font-normal text-text-secondary">{c.saveFull.detail}</span>}
                </p>
              ) : (
              <>
                {/* QA S-02: 서버에 저장되지 못했으면 '저장했어요'가 아니라 이유를 보여 줘요 */}
                {srv.state === "local" ? (
                  <p role="alert" className="flex items-start gap-2 text-body-md font-semibold text-status-error">
                    <Icon name="alert" size={20} className="mt-0.5 shrink-0" />
                    {srv.message}
                  </p>
                ) : (
                  <p role="status" className="flex items-center gap-2 text-body-md font-semibold text-text-primary">
                    <Icon name="checkCircle" size={20} className="shrink-0 text-icon-brand" />
                    {srv.state === "saving" ? c.savedLocal : c.saved}
                  </p>
                )}
                {srv.state === "saving" && <p className="mt-1.5 text-body-sm text-text-secondary">{c.savingServer}</p>}
                <div className="mt-5 flex flex-col gap-2">
                  <button type="button" onClick={() => keepChart(true)} className="inline-flex h-11 w-full items-center justify-center rounded-md bg-(--color-canvas) text-body-md font-semibold text-text-primary hover:bg-(--color-canvas-strong)">
                    {c.saveAsNew}
                  </button>
                  <Link href="/mypage" className="inline-flex h-11 w-full items-center justify-center rounded-md bg-(--color-canvas) text-body-md font-semibold text-text-primary hover:bg-(--color-canvas-strong)">
                    {c.savedLink}
                  </Link>
                </div>
                <p className="mt-2 text-body-sm text-text-secondary">{c.saveAsNewHint}</p>
              </>
              )
            ) : (
              <>
                <p className="text-body-md font-semibold text-text-primary">{c.saveTitle}</p>
                <p className="mt-1.5 whitespace-pre-line text-body-sm text-text-secondary">{c.saveNotice}</p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href="/login" onClick={holdChart("login")} className="inline-flex h-11 items-center justify-center rounded-md bg-gradient-brand text-body-md font-semibold text-text-on-brand">
                    {c.login}
                  </Link>
                  <Link href="/signup" onClick={holdChart("signup")} className="inline-flex h-11 items-center justify-center rounded-md bg-(--color-canvas) text-body-md font-semibold text-text-primary">
                    {c.signup}
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
        {pop === "export" && (
          <div role="dialog" aria-label={c.export.title} className={sheet}>
            <Segmented value={exportTab} onChange={(v) => setExportTab(v)} options={c.export.tabs.map((l, i) => ({ value: i as 0 | 1, label: l }))} />
            <div className="mt-5 flex flex-col gap-4">
              <Field label={c.export.fileName}>
                <input data-clarity-mask="True" value={fileName} placeholder={chartTitle}onChange={(e) => setFileName(e.target.value)} className={CONTROL} />
              </Field>
              {exportTab === 0 ? (
                <>
                  <div>
                    <span className="text-body-sm text-text-secondary">{c.export.format}</span>
                    <div className="mt-1.5 flex flex-col gap-1" role="radiogroup" aria-label={c.export.format}>
                      {(c.export.formats as ExportFormat[]).map((fm) => (
                        <button
                          key={fm}
                          type="button"
                          role="radio"
                          aria-checked={format === fm}
                          onClick={() => setFormat(fm)}
                          className={`flex h-12 items-center justify-between rounded-md px-4 text-left transition-colors ${format === fm ? "bg-violet-50" : "bg-(--color-canvas) hover:bg-(--color-canvas-strong)"}`}
                        >
                          <span className={`text-body-md font-bold ${format === fm ? "text-text-brand" : "text-text-primary"}`}>{fm}</span>
                          <span className="text-body-sm text-text-secondary">{c.export.formatNotes[fm]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Segmented
                      label={c.export.dpi}
                      value={dpi}
                      onChange={setDpi}
                      options={[
                        { value: 300, label: "300" },
                        // 로그인하면 600 DPI를 쓸 수 있어요(비회원은 잠금 + 이유는 화면 낭독기 · 마우스 올림으로)
                        session
                          ? { value: 600, label: "600" }
                          : {
                              value: 600,
                              disabled: true,
                              aria: c.export.dpiLocked,
                              label: (
                                <>
                                  <Icon name="lock" size={16} />
                                  600
                                </>
                              ),
                            },
                      ]}
                    />
                  </div>
                </>
              ) : null}
              <button type="button" onClick={download} className="mt-1 inline-flex h-12 items-center justify-center gap-1.5 rounded-md bg-gradient-brand text-body-md font-semibold text-text-on-brand hover:bg-right">
                <Icon name="download" size={20} />
                {exportTab === 1 ? c.export.dataSubmit : c.export.submit}
              </button>
              <p role="status" data-clarity-mask="True" className={`text-center text-body-sm text-text-brand ${saved ? "" : "sr-only"}`}>
                {saved ? `${saved} · ${c.export.done}` : ""}
              </p>
            </div>
          </div>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-[248px_minmax(0,1fr)_320px] lg:overflow-hidden">
        {/* 왼쪽: 데이터셋 · 차트 종류 12개 */}
        <aside style={build(1).style} className="tool-build flex flex-col gap-6 bg-bg-primary px-4 py-5 lg:mt-px lg:overflow-y-auto">
          <div className="hidden lg:block">
            <p className="px-2 text-body-sm font-semibold text-text-tertiary">{c.datasets}</p>
            <ul className="mt-2 flex flex-col gap-1">
              <li className="group flex items-center gap-1 rounded-md bg-violet-50 py-1 pl-3 pr-1 text-body-md font-semibold text-text-brand">
                <span id={`${uid}file`} data-clarity-mask="True" className="fade-end min-w-0 flex-1 py-1.5" title={data.name}>
                  {data.name}
                </span>
                {onRemoveFile && (
                  <button
                    type="button"
                    onClick={onRemoveFile}
                    id={`${uid}remove`}
                    aria-label={c.removeFile}
                    aria-labelledby={`${uid}file ${uid}remove`}
                    title={c.removeFile}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-icon-brand opacity-0 transition-opacity hover:bg-violet-100 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                  >
                    <Icon name="close" size={16} />
                  </button>
                )}
              </li>
              <li>
                <button type="button" onClick={onNewFile} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-body-md text-text-secondary transition-colors hover:bg-(--color-canvas) hover:text-text-primary">
                  <Icon name="plus" size={20} className="shrink-0" />
                  {c.newFile}
                </button>
              </li>
            </ul>
          </div>
          {/* 1024 미만: 데이터셋 목록이 숨겨지므로 파일 이름 + 파일 변경 버튼을 한 줄로(QA #6) */}
          <div className="flex items-center gap-2 lg:hidden">
            <span data-clarity-mask="True" className="min-w-0 flex-1 truncate rounded-md bg-violet-50 px-3 py-2.5 text-body-md font-semibold text-text-brand" title={data.name}>
              {data.name}
            </span>
            <button type="button" onClick={onNewFile} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-(--color-canvas) px-3.5 text-body-md text-text-secondary transition-colors hover:bg-(--color-canvas-strong) hover:text-text-primary">
              <Icon name="plus" size={20} className="shrink-0" />
              {c.newFile}
            </button>
          </div>
          {/* 1024 미만: 차트 종류를 한 줄 가로 스크롤로(차트가 바로 보이게) */}
          <div className="flex flex-col gap-4">
            <p className="px-2 text-body-sm font-semibold text-text-tertiary">{c.kinds}</p>
            <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
            {byFamily(LIVE).map((g) => (
              <div key={g.key} className="contents lg:block">
                <p className="hidden px-2 text-caption text-text-tertiary lg:block">{g.name}</p>
                <div className="contents lg:mt-1.5 lg:flex lg:flex-col lg:gap-0.5" role="group" aria-label={g.name}>
                  {g.items.map((it) => {
                    const t = it.type as ChartType;
                    const on = kind === t;
                    const ok = can(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        aria-pressed={on}
                        disabled={!ok}
                        onClick={() => pick(t)}
                        title={ok ? it.desc : isPlus(t) ? lackText(lackOf(t, ck)) : NEEDS[t].positive ? startPage.pick.needPositive : startPage.pick.needPair}
                        className={`flex shrink-0 items-center gap-3 rounded-md px-2.5 py-2 text-left text-body-md transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          on ? "bg-violet-50 font-bold text-text-brand" : "text-text-secondary hover:bg-(--color-canvas) hover:text-text-primary"
                        }`}
                      >
                        <span className={`flex size-8 shrink-0 items-center justify-center rounded-sm ${on ? "bg-bg-primary text-icon-brand" : "bg-(--color-canvas) text-icon-secondary"}`}>
                          <ChartGlyph type={t} size={20} />
                        </span>
                        <span className="min-w-0 truncate">{it.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            </div>
          </div>
          <ThemeToggle variant="segmented" className="mt-auto max-lg:hidden" />
        </aside>

        {/* 가운데: 차트 카드 + 요약 + 표 / 데이터셋 탭 */}
        <main data-clarity-mask="True" className="flex min-w-0 flex-col p-4 md:p-6 lg:overflow-y-auto">
          {tab === "data" ? (
            <div key="data" className="editor-swap flex min-h-0 flex-1 flex-col">
              <DataGrid data={data} onChange={(names, rows) => { noteOption("table", "edited", kind); editData(names, rows); }} inChart={inChart} mode={rowMode} onRowClick={onRowClick} labelCol={labelCol} valueCols={vcs} summary={summary} />
            </div>
          ) : (
            <div key="chart" className={`flex min-h-0 flex-1 flex-col gap-4 ${built ? "editor-swap" : ""}`}>
              <div className="flex flex-col gap-4 xl:flex-row">
                <div style={build(2).style} className="tool-build min-w-0 flex-1 overflow-hidden rounded-xl bg-bg-primary p-4">
                  <div className="overflow-hidden rounded-lg">
                    {drawable ? (
                      <DataChart
                        key={kind}
                        ref={svg}
                        kind={kind}
                        labels={chartData.labels}
                        series={chartData.series}
                        errors={chartData.errors}
                        title={chartTitle}
                        valueName={valueName}
                        bg={BG[bg]}
                        opts={opts}
                        x={chartData.x}
                        xName={chartData.xName}
                        sizes={chartData.sizes}
                        sizeName={chartData.sizeName}
                        targets={chartData.targets}
                        starts={chartData.starts}
                        ends={chartData.ends}
                        groups={chartData.groups}
                        frame={need.race ? shownFrame : undefined}
                      />
                    ) : (
                      <p className="flex aspect-[8/5] items-center justify-center whitespace-pre-line px-6 text-center text-body-md text-text-secondary">{c.rows.empty}</p>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 xl:flex xl:w-56 xl:flex-col">
                  {[
                    { k: c.stats.count, v: `${stats.count}개` },
                    { k: c.stats.avg, v: fmt(stats.avg) },
                    { k: c.stats.max, v: fmt(stats.max) },
                  ].map((s, si) => (
                    <div key={s.k} style={build(3 + si).style} className="tool-build flex min-w-0 flex-1 flex-col justify-center rounded-xl bg-bg-primary px-4 py-4 sm:px-6 sm:py-5">
                      <p className="text-body-sm text-text-secondary">{s.k}</p>
                      <p title={s.v} className="mt-1.5 text-title-md font-bold tabular-nums [overflow-wrap:anywhere] sm:text-title-lg">{s.v}</p>
                    </div>
                  ))}
                </div>
              </div>
              {chartData.cut && <p className="whitespace-pre-line px-1 text-caption text-text-secondary">{c.limit}</p>}
              {/* 표 미리보기(토스페이먼츠 표) — 누르면 데이터셋 탭 */}
              <div style={build(6).style} className="tool-build min-h-0 overflow-auto rounded-xl bg-bg-primary px-2">
                <table className="w-max min-w-full text-left">
                  <thead className="sticky top-0 bg-bg-primary">
                    <tr className="border-b border-(--color-canvas-strong)">
                      {data.cols.map((col, i) => (
                        <th key={i} title={col.name} className={`max-w-(--table-cell-max) truncate whitespace-nowrap px-6 pb-3 pt-5 text-body-sm font-semibold ${vcs.includes(i) ? "text-text-brand" : "text-text-tertiary"}`}>
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.slice(0, 6).map((r, ri) => (
                      <tr key={ri} className="border-b border-(--color-canvas) last:border-b-0">
                        {r.map((v, ci) => (
                          <td key={ci} title={v || undefined} className={`h-14 max-w-(--table-cell-max) truncate whitespace-nowrap px-6 text-body-md tabular-nums ${vcs.includes(ci) ? "font-semibold text-text-primary" : "text-text-secondary"}`}>
                            {v || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {n > 6 && (
                  <button type="button" onClick={() => setTab("data")} className="w-full py-4 text-body-sm font-semibold text-text-secondary transition-colors hover:text-text-primary">
                    {c.tabs.data} {n.toLocaleString()}행 모두 보기
                  </button>
                )}
              </div>
            </div>
          )}
        </main>

        {/* 오른쪽: 차트 설정 */}
        <aside style={build(7).style} className="tool-build flex flex-col bg-bg-primary px-5 py-6 lg:mt-px lg:overflow-y-auto" aria-label={c.settings}>
          <p className="pb-2 text-title-sm font-bold">{c.settings}</p>

          <Group title={c.groups.data} open={!!open.data} onToggle={() => toggle("data")} onUse={used("data")} mask>
            {!(ui && need.obs === "pooled") && (
              <Field label={labelTitle}>
                <Dropdown label={labelTitle} value={labelCol} onChange={(v) => { noteOption("labelCol", v, kind); setLabelCol(Number(v)); }} options={data.cols.map((col, i) => ({ value: i, label: col.name }))} />
              </Field>
            )}
            {ui && need.group && (
              <Field label={pc.group}>
                <Dropdown label={pc.group} value={cols.group} onChange={(v) => setCol("group", Number(v))} options={[{ value: -1, label: c.error.none }, ...colOptions(ck.texts.filter((i) => i !== labelCol))]} />
              </Field>
            )}
            {ui && need.xy && (
              <Field label={pc.x}>
                <Dropdown label={pc.x} value={cols.x} onChange={(v) => setCol("x", Number(v))} options={colOptions(numCols)} />
              </Field>
            )}
            {ui && need.flow && (
              <Field label={pc.target}>
                <Dropdown label={pc.target} value={cols.target} onChange={(v) => setCol("target", Number(v))} options={colOptions(data.cols.map((_, i) => i).filter((i) => i !== labelCol))} />
              </Field>
            )}
            {ui && need.dates && (
              <>
                <Field label={pc.start}>
                  <Dropdown label={pc.start} value={cols.start} onChange={(v) => setCol("start", Number(v))} options={colOptions(ck.dates)} />
                </Field>
                <Field label={pc.end}>
                  <Dropdown label={pc.end} value={cols.end} onChange={(v) => setCol("end", Number(v))} options={colOptions(ck.dates)} />
                </Field>
              </>
            )}
            {ui && need.dates ? null : need.multi ? (
              <div>
                <span className="text-body-sm text-text-secondary">{maxCols === 8 ? c.valuesMulti : pc.valuesMax(maxCols)}</span>
                <div className="mt-1.5 flex flex-col">
                  {valueChoices.map((i) => {
                    const on = vcs.includes(i);
                    return (
                      <Check
                        key={i}
                        label={data.cols[i].name}
                        on={on}
                        disabled={!on && vcs.length >= maxCols}
                        onChange={(v) => setValueCols(v ? [...vcs, i].sort((a, b) => a - b) : vcs.filter((x) => x !== i).length ? vcs.filter((x) => x !== i) : vcs)}
                      />
                    );
                  })}
                </div>
                {unitMix && <p role="note" className="mt-2 text-caption text-status-error">{pc.unitMix}</p>}
              </div>
            ) : (
              <Field label={ui && need.xy ? pc.y : ui && need.flow ? pc.flowValue : c.value}>
                <Dropdown label={ui && need.xy ? pc.y : ui && need.flow ? pc.flowValue : c.value} value={vc} onChange={(v) => setValueCols([Number(v)])} options={colOptions(valueChoices)} />
              </Field>
            )}
            {ui && need.size && (
              <Field label={pc.size}>
                <Dropdown label={pc.size} value={cols.size} onChange={(v) => setCol("size", Number(v))} options={colOptions(numCols)} />
              </Field>
            )}
            {ui && need.map && (
              <>
                <Switch label={pc.countryNames} on={opts.pointLabels} onChange={(v) => set("pointLabels", v)} />
                {dupes.length > 0 && (
                  <p className="text-caption text-text-secondary">
                    {pc.dupes}
                    <br />
                    {dupes.slice(0, 4).map((d) => `${d.name} ${d.rows}행`).join(", ") + (dupes.length > 4 ? " …" : "")}
                  </p>
                )}
                {unknown.length > 0 && (
                  <p className="text-caption text-status-error">
                    {pc.unknown(unknown.length)}
                    <br />
                    {unknown.slice(0, 6).join(", ") + (unknown.length > 6 ? " …" : "")}
                  </p>
                )}
              </>
            )}
            {kind === "sankey" && dropped.length > 0 && (
              <p className="text-caption text-status-error">
                {pc.dropped(dropped.length)}
                <br />
                {dropped.slice(0, 4).map((d) => `${d.from}→${d.to} ${d.value}`).join(", ") + (dropped.length > 4 ? " …" : "")}
              </p>
            )}
            {ui && need.xy && <Switch label={pc.pointNames} on={opts.pointLabels} onChange={(v) => set("pointLabels", v)} />}
            {ui && need.race && (
              <>
                <div>
                  <span className="text-body-sm text-text-secondary">{pc.play}</span>
                  <div className="mt-1.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      disabled={frames < 2}
                      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md bg-(--color-canvas) px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong) disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Icon name={playing ? "pause" : "play"} size={16} className="text-icon-secondary" />
                      {playing ? pc.pause : pc.play}
                    </button>
                    <input
                      type="range"
                      aria-label={pc.frame}
                      min={1}
                      max={Math.max(frames, 1)}
                      value={shownFrame + 1}
                      onChange={(e) => {
                        setPlaying(false);
                        setFrame(Number(e.target.value) - 1);
                      }}
                      className="mac-range min-w-0 flex-1"
                      style={{ "--p": `${frames > 1 ? (shownFrame / (frames - 1)) * 100 : 100}%` } as CSSProperties}
                    />
                  </div>
                  <span className="mt-1 block text-caption text-text-tertiary">{pc.now(chartData.labels[shownFrame] ?? "-", shownFrame + 1, frames)}</span>
                </div>
                <Slider label={pc.raceBars} value={opts.raceBars} min={3} max={20} unit={pc.unit} onChange={(v) => set("raceBars", v)} />
              </>
            )}
            {need.error && (
              // 오차 열이 없으면 막대만 그려져 일반 막대 차트처럼 보여요 → 왜 그런지, 어떻게 하면 되는지 칸 아래에 알려 줘요
              <Field label={c.error.label} hint={ec >= 0 ? undefined : errChoices.length ? c.error.pickHint : c.error.missing}>
                <Dropdown label={c.error.label} value={ec} onChange={(v) => { noteOption("errorCol", v, kind); setErrorCol(Number(v)); }} options={[{ value: -1, label: c.error.none }, ...colOptions(errChoices)]} />
              </Field>
            )}
            <Segmented label={c.rows.label} value={rowMode} onChange={(v) => { noteOption("rowMode", v, kind); setRowMode(v); }} options={[{ value: "range", label: c.rows.modes[0] }, { value: "pick", label: c.rows.modes[1] }]} />
            {rowMode === "range" ? (
              <div>
                <div className="flex items-center gap-2">
                  <input type="number" aria-label={c.rows.from} min={1} max={n} value={from} onChange={(e) => setRowFrom(Number(e.target.value) || 1)} className={`${CONTROL} tabular-nums`} />
                  <span aria-hidden className="text-text-tertiary">~</span>
                  <input type="number" aria-label={c.rows.to} min={from} max={n} value={to} onChange={(e) => setRowTo(Number(e.target.value) || n)} className={`${CONTROL} tabular-nums`} />
                </div>
              </div>
            ) : (
              <div className="rounded-md bg-(--color-canvas) px-4 py-3">
                <p className="text-body-md font-semibold text-text-primary">{c.rows.picked(picked.size)}</p>
                <div className="mt-2 flex gap-3">
                  <button type="button" onClick={() => setPicked(new Set(data.rows.map((_, i) => i)))} className="text-body-sm font-semibold text-text-brand hover:underline">
                    {c.rows.all}
                  </button>
                  <button type="button" onClick={() => setPicked(new Set())} className="text-body-sm font-semibold text-text-secondary hover:underline">
                    {c.rows.none}
                  </button>
                  <button type="button" onClick={() => setTab("data")} className="ml-auto text-body-sm font-semibold text-text-secondary hover:underline">
                    {c.tabs.data} →
                  </button>
                </div>
              </div>
            )}
            {need.sort && !need.autoSort && (
              <Field label={c.sort.label}>
                <Dropdown label={c.sort.label} value={sort} onChange={(v) => { noteOption("sort", Number(v), kind); setSort(Number(v)); }} options={c.sort.options.map((l, i) => ({ value: i, label: l }))} />
              </Field>
            )}
            {ui && need.bins && (
              <Field label={pc.bins}>
                <input type="number" min={0} step="any" inputMode="decimal" value={opts.binWidth > 0 ? opts.binWidth : ""} placeholder={pc.binsAuto} onChange={(e) => set("binWidth", Number(e.target.value) > 0 ? Number(e.target.value) : 0)} className={`${CONTROL} tabular-nums`} />
              </Field>
            )}
            {ui && need.smooth && <Slider label={pc.smoothing} value={opts.smoothing} min={25} max={300} unit="%" onChange={(v) => set("smoothing", v)} />}
            {mergeable && (
              <Field label={c.merge.label}>
                <Segmented value={merge} onChange={(v) => { noteOption("merge", v, kind); setMerge(v); }} options={c.merge.options.map((l, i) => ({ value: i, label: l }))} />
              </Field>
            )}
            {!(ui && need.obs) && (
              <Field label={c.count.label}>
                <input type="number" min={1} inputMode="numeric" value={count} placeholder={c.count.placeholder} onChange={(e) => { noteOption("count", e.target.value, kind); setCount(e.target.value); }} className={`${CONTROL} tabular-nums`} />
              </Field>
            )}
            {round && <Switch label={c.groupRest} on={opts.groupRest} onChange={(v) => set("groupRest", v)} />}
          </Group>

          <Group title={c.groups.title} open={!!open.title} onToggle={() => toggle("title")} onUse={used("title")} mask>
            <Field label={c.titleText}>
              <input value={title} placeholder={defaultTitle} maxLength={textMax(opts.titleSize)} onChange={(e) => { noteOption("title", e.target.value, kind); setTitle(e.target.value.slice(0, textMax(opts.titleSize))); }} className={CONTROL} />
            </Field>
            <Switch label={c.showTitle} on={opts.showTitle} onChange={(v) => set("showTitle", v)} />
            {opts.showTitle && (
              <>
                <Slider label={c.size} value={opts.titleSize} min={24} max={56} unit="px" onChange={(v) => { set("titleSize", v); setTitle((t) => t.slice(0, textMax(v))); }} />
                <Switch label={c.bold} on={opts.titleBold} onChange={(v) => set("titleBold", v)} />
                <Segmented label={c.align.label} value={opts.titleAlign} onChange={(v) => set("titleAlign", v)} options={ALIGNS.map((a, i) => ({ value: a, label: c.align.options[i] }))} />
              </>
            )}
            <Field label={c.subText}>
              <input value={opts.subtitle} placeholder={c.subPlaceholder} maxLength={textMax(opts.subSize)} onChange={(e) => set("subtitle", e.target.value.slice(0, textMax(opts.subSize)))} className={CONTROL} />
            </Field>
            {opts.subtitle.trim() && (
              <>
                <Slider label={c.size} value={opts.subSize} min={16} max={36} unit="px" onChange={(v) => { set("subSize", v); set("subtitle", opts.subtitle.slice(0, textMax(v))); }} />
                <Switch label={c.bold} on={opts.subBold} onChange={(v) => set("subBold", v)} />
                <Segmented label={c.align.label} value={opts.subAlign} onChange={(v) => set("subAlign", v)} options={ALIGNS.map((a, i) => ({ value: a, label: c.align.options[i] }))} />
              </>
            )}
          </Group>

          <Group title={c.groups.color} open={!!open.color} onToggle={() => toggle("color")} onUse={used("color")}>
            <div>
              <span className="text-body-sm text-text-secondary">{c.color}</span>
              <div className="mt-2 grid grid-cols-9 gap-2" role="group" aria-label={c.color}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => {
                  const on = !opts.custom && opts.color === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-label={c.colorNames[k - 1]}
                      title={c.colorNames[k - 1]}
                      aria-pressed={on}
                      onClick={() => { noteOption("color", k, kind); setOpts((o) => ({ ...o, color: k, custom: "" })); }}
                      className="flex aspect-square items-center justify-center rounded-full text-text-on-brand transition-transform duration-200 hover:scale-110"
                      style={{ background: `var(--color-chart-${k})` }}
                    >
                      {on && <Icon name="checkCircle" size={16} />}
                    </button>
                  );
                })}
                {/* 직접 고르기 — 색 칸을 누르면 브라우저 색 고르기 창 */}
                <label
                  title={c.customColor}
                  className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-full transition-transform duration-200 hover:scale-110 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-400 ${opts.custom ? "text-text-on-brand" : "bg-(--color-canvas) text-icon-secondary"}`}
                  style={opts.custom ? { background: opts.custom } : undefined}
                >
                  {(opts.custom || pickerStart) && <input type="color" aria-label={c.customColor} value={opts.custom || pickerStart} onChange={(e) => set("custom", e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" />}
                  <Icon name={opts.custom ? "checkCircle" : "palette"} size={16} />
                </label>
              </div>
            </div>
            {multiColor && (
              <Segmented label={c.palette.label} value={opts.palette} onChange={(v) => set("palette", v)} options={[{ value: "mono", label: c.palette.options[0] }, { value: "multi", label: c.palette.options[1] }]} />
            )}
            <Slider label={c.tone} ends={c.toneEnds} value={opts.tone} min={-50} max={50} onChange={(v) => set("tone", v)} />
            <Segmented
              label={c.bg.label}
              value={bg}
              onChange={(v) => { noteOption("bg", v, kind); setBg(v); }}
              options={c.bg.options.map((b) => ({
                value: b.key,
                label: (
                  <>
                    <span aria-hidden className={`size-3.5 rounded-full border border-(--color-canvas-strong) ${BG_SWATCH[b.key]}`} />
                    {b.label}
                  </>
                ),
              }))}
            />
          </Group>

          <Group title={shapeTitle} open={!!open.shape} onToggle={() => toggle("shape")} onUse={used("shape")}>
            {bars && (
              <>
                <Slider label={c.barWidth} value={opts.barWidth} min={20} max={100} unit="%" onChange={(v) => set("barWidth", v)} />
                <Field label={c.corner.label}>
                  <Dropdown label={c.corner.label} value={opts.corner} onChange={(v) => set("corner", v as ChartOpts["corner"])} options={[{ value: "round", label: c.corner.options[0] }, { value: "square", label: c.corner.options[1] }]} />
                </Field>
                {kind === "bar" && (
                  <Field label={c.highlight.label}>
                    <Dropdown
                      label={c.highlight.label}
                      value={opts.highlight}
                      onChange={(v) => set("highlight", v as ChartOpts["highlight"])}
                      options={[{ value: "max", label: c.highlight.options[0] }, { value: "min", label: c.highlight.options[1] }, { value: "none", label: c.highlight.options[2] }]}
                    />
                  </Field>
                )}
              </>
            )}
            {lineish && (
              <>
                <Field label={c.curve.label}>
                  <Dropdown label={c.curve.label} value={opts.curve} onChange={(v) => set("curve", v as ChartOpts["curve"])} options={[{ value: "smooth", label: c.curve.options[0] }, { value: "straight", label: c.curve.options[1] }]} />
                </Field>
                {kind !== "stackArea" && <Switch label={c.points} on={opts.points} onChange={(v) => set("points", v)} />}
              </>
            )}
            {ui && (
              <>
                {ui.width && <Slider label={ui.width === "bar" ? c.barWidth : pc.width[ui.width]} value={opts.barWidth} min={20} max={100} unit="%" onChange={(v) => set("barWidth", v)} />}
                {ui.corner && (
                  <Field label={c.corner.label}>
                    <Dropdown label={c.corner.label} value={opts.corner} onChange={(v) => set("corner", v as ChartOpts["corner"])} options={[{ value: "round", label: c.corner.options[0] }, { value: "square", label: c.corner.options[1] }]} />
                  </Field>
                )}
                {ui.highlight && (
                  <Field label={c.highlight.label}>
                    <Dropdown
                      label={c.highlight.label}
                      value={opts.highlight}
                      onChange={(v) => set("highlight", v as ChartOpts["highlight"])}
                      options={[{ value: "max", label: c.highlight.options[0] }, { value: "min", label: c.highlight.options[1] }, { value: "none", label: c.highlight.options[2] }]}
                    />
                  </Field>
                )}
                {ui.points && <Switch label={c.points} on={opts.points} onChange={(v) => set("points", v)} />}
              </>
            )}
            <Switch label={c.values} on={opts.values} onChange={(v) => set("values", v)} />
          </Group>

          {!round && (!ui || ui.axes) && (
            <Group title={c.groups.axis} open={!!open.axis} onToggle={() => toggle("axis")} onUse={used("axis")}>
              {(!ui || ui.grid) && <Switch label={c.grid} on={opts.grid} onChange={(v) => set("grid", v)} />}
              {(!ui || ui.ticks) && <Switch label={c.ticks} on={opts.ticks} onChange={(v) => set("ticks", v)} />}
              {(!ui || ui.axisTitle) && <Switch label={c.axisTitle} on={opts.axisTitle} onChange={(v) => set("axisTitle", v)} />}
              <Slider label={c.size} value={opts.axisSize} min={14} max={30} unit="px" onChange={(v) => set("axisSize", v)} />
              <Switch label={c.bold} on={opts.axisBold} onChange={(v) => set("axisBold", v)} />
              {(!ui || ui.xDir) && (
                <Segmented
                  label={c.xDir.label}
                  value={opts.xDir}
                  onChange={(v) => set("xDir", v)}
                  options={(["auto", "h", "diag", "v"] as const).map((d, i) => ({ value: d, label: c.xDir.options[i] }))}
                />
              )}
            </Group>
          )}

          {!(ui && noLegend(kind)) && (
            <Group title={c.groups.legend} open={!!open.legend} onToggle={() => toggle("legend")} onUse={used("legend")}>
              <Switch label={c.legend} on={opts.legend} onChange={(v) => set("legend", v)} />
              {opts.legend && (
                <>
                  {/* 히트맵 · 상관 · 지도의 색 단계 범례는 위 · 아래만(오른쪽 목록 자리가 없어요) */}
                  <Segmented label={c.legendPos.label} value={opts.legendPos} onChange={(v) => set("legendPos", v)} options={(["top", "bottom", "right"] as const).map((p, i) => ({ value: p, label: c.legendPos.options[i], disabled: p === "right" && isScaleKind(kind) }))} />
                  <Slider label={c.size} value={opts.legendSize} min={14} max={28} unit="px" onChange={(v) => set("legendSize", v)} />
                </>
              )}
            </Group>
          )}

          <Group title={c.groups.font} open={!!open.font} onToggle={() => toggle("font")} onUse={used("font")}>
            <Field label={c.font.label}>
              <Dropdown label={c.font.label} value={c.font.options.includes(opts.font) ? opts.font : c.font.options[0]} onChange={(v) => set("font", String(v))} options={c.font.options.map((fo) => ({ value: fo, label: fo }))} />
            </Field>
          </Group>

          <Group title={c.groups.margin} open={!!open.margin} onToggle={() => toggle("margin")} onUse={used("margin")}>
            {/* 순서: 위 · 아래 · 왼쪽 · 오른쪽 → margin [위, 오른쪽, 아래, 왼쪽] */}
            {([0, 2, 3, 1] as const).map((side, i) => (
              <Slider
                key={side}
                label={c.margin.sides[i]}
                value={opts.margin[side]}
                min={0}
                max={120}
                step={4}
                unit="px"
                onChange={(v) => {
                  noteOption("margin", v, kind);
                  setOpts((o) => {
                    const m = [...o.margin] as ChartOpts["margin"];
                    m[side] = v;
                    return { ...o, margin: m };
                  });
                }}
              />
            ))}
          </Group>

          <Group title={c.groups.source} open={!!open.source} onToggle={() => toggle("source")} onUse={used("source")} mask>
            <Field label={c.groups.source}>
              <input value={opts.source} placeholder={c.source.placeholder} maxLength={80} onChange={(e) => set("source", e.target.value)} className={CONTROL} />
            </Field>
          </Group>
        </aside>
      </div>
      <span id={`${uid}dialog`} data-clarity-mask="True" className="sr-only">{`${chartTitle} 편집하기`}</span>
    </div>
  );
}
