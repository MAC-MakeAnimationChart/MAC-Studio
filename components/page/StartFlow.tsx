"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type DragEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { EditorTool, type EditorSnapshot } from "./EditorTool";
import { StartTutorial } from "./StartTutorial";
import { DataChart, DEFAULT_OPTS } from "./DataChart";
import Link from "next/link";
import { formatBytes, inferCols, parseCsv, parseXlsx, xlsxSheetNames, type Table } from "@/lib/readTable";
import { Dropdown } from "@/components/ui/Dropdown";
import { uploadLimitMb, useSession } from "@/lib/session";
import { autoFix, checkData, decodeText, isWideYears, rawToTable, toRaw, transposeRaw, type Issue, type Raw } from "@/lib/dataCheck";
import { LIVE, NEEDS, samplePreview, type ChartType } from "@/lib/chartCatalog";
import { isPlus, kindDefaults } from "./DataChartPlus";
import { canDraw, colKinds, lackOf, NO_COLS } from "@/lib/chartColumns";
import { startPage as c } from "@/content/pages";
import { START_DRAFT_KEY } from "@/lib/storage-keys";
import { markUpload, rowBucket, secondsSinceUpload, timeBucket, track } from "@/lib/track";

/**
 * StartFlow — '시작하기'(메모 153 토스 닉네임 온보딩 문법, 바탕은 연보라 .start-sky).
 * 화면마다: 질문(title-xl) → 부드러운 흰 칸(흰 90%, 테두리 없음) → 바닥 가운데 알약 버튼.
 *  1 파일 올리기: 흰 카드 하나가 올리기 칸(메모 173: 안쪽 색 칸·경계 없음) → 파일을 고르면 그 자리가 바로 파일 카드(174)로
 *    (확장자 배지 · 이름 · 진행 막대 · %, 오류는 빨간 문구) → 다 올리면 큰 체크 + 크기·행·열(163) · X.
 *  2 데이터 확인(메모 161·167~170 + 12/01 팀 서비스 점검): 파일 이름 + 점검 결과(고치기 버튼 · 추천 고치기 모두 적용 · 되돌리기) + 표.
 *    빨간 항목(숫자 열 없음 등)이 있으면 다음으로 못 가요.
 *  3 차트 선택(메모 253): 이전 카드 디자인 그대로, 카드는 만들 수 있는 28종(팀 서비스와 같은 목록 · 12/04 새 16종 추가).
 *  알약 버튼(메모 252)은 화면 바닥 고정 대신 카드·표 바로 아래 48px.
 *  → 툴(메모 280): 화면이 살짝 사라진 뒤 툴 판이 하나씩 올라와 쌓여요(예전 빛 번짐 전환 삭제).
 * 움직임 줄이기 설정이면 전환 없이 바로 툴로.
 */
type Step = 0 | 1 | 2 | "editor";
type Upload = { name: string; ext: string; size: number; progress: number; state: "uploading" | "done" | "error"; message?: string };

const LEVEL: Record<Issue["level"], { icon: "alert" | "info"; tone: string; bg: string }> = {
  error: { icon: "alert", tone: "text-status-error", bg: "bg-bg-error-subtle" },
  warn: { icon: "alert", tone: "text-text-warning", bg: "bg-bg-warning-subtle" },
  info: { icon: "info", tone: "text-text-brand", bg: "bg-bg-brand-subtle" },
};
const UPLOAD_MS = 1400;
/** 백엔드가 저장하는 행 수 한도(MAC-BE DatasetCommandValidator MAX_ROWS) — QA D-04 */
const MAX_ROWS = 100_000;
const num = (v: string) => Number((v ?? "").replace(/,/g, ""));
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 바닥 가운데 알약 버튼(토스 실측 56 · 좌우 28 · 20px/600). 꺼짐 = grey-400 바탕 + 흰 글자 */
function Pill({ children, onClick, disabled, tone = "brand" }: { children: ReactNode; onClick?: () => void; disabled?: boolean; tone?: "brand" | "soft" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-(--control-pill) items-center justify-center rounded-pill px-7 text-title-sm font-semibold transition-[background-color,transform] duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-[0.97] disabled:pointer-events-none ${
        tone === "soft" ? "bg-bg-primary/80 text-text-primary hover:bg-bg-primary" : "bg-gradient-brand text-text-on-brand hover:bg-right disabled:bg-none disabled:bg-(--color-bg-disabled) disabled:text-(--color-text-on-disabled)"
      }`}
    >
      {children}
    </button>
  );
}


/** 파일 배지(레퍼런스의 확장자 문서 아이콘) — CSV 보라 · XLSX 아이스 · 그 밖은 회색 */
function FileBadge({ ext }: { ext: string }) {
  const tone = ext === "csv" ? "bg-violet-500" : ext === "xlsx" ? "bg-ice-700" : "bg-grey-400";
  return (
    <span className={`flex h-11 w-9 shrink-0 items-end justify-center rounded-sm pb-1.5 text-caption font-bold uppercase text-text-on-brand ${tone}`}>
      {ext.slice(0, 4) || "?"}
    </span>
  );
}

/** 차트 선택 카드 속 그림 — 편집 툴 차트(DataChart) 그대로, 샘플 값 · 제목 · 범례 · 숫자 없이 */
function Thumb({ t }: { t: ChartType }) {
  const s = samplePreview(t);
  return <DataChart kind={t} {...s} title="" bg="var(--color-bg-primary)" opts={{ ...DEFAULT_OPTS, ...kindDefaults(t), showTitle: false, values: false, axisSize: 26 }} crop />;
}

/** 나타나기(제목 → 내용 순서) */
function In({ i = 0, className = "", children }: { i?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`start-in ${className}`} style={{ animationDelay: `${i * 80}ms` }}>
      {children}
    </div>
  );
}

// 편집 단계에서 새로고침해도 편집 상태가 남게 표 + 설정까지 함께 보관해요(QA E-01). 저장소가 모자라면 raw는 editor 표로 대신해요
type Draft = { raw?: Raw; step: Step; kind: ChartType | null; folder?: string; editor?: EditorSnapshot };
const rawOf = (d: Draft): Raw | null => d.raw ?? (d.editor ? { name: d.editor.set.name, size: 0, headers: d.editor.set.head, rows: d.editor.set.rows } : null);
const tableOf = (s: EditorSnapshot["set"], types?: string[]): Table => ({
  name: s.name,
  size: 0,
  cols: inferCols(s.head, s.rows).map((col, i) => ({ ...col, name: s.head[i] ?? col.name, type: types?.[i] === "number" ? ("number" as const) : col.type })),
  rows: s.rows,
  total: s.rows.length,
});
const noSubscribe = () => () => {};
const readDraft = () => {
  try {
    return sessionStorage.getItem(START_DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
};

/** 새로고침해도 올린 파일·진행 단계가 남도록 탭 저장소(sessionStorage)에서 이어받아요(탭을 닫으면 사라짐). 편집 중이던 옵션은 저장하지 않고 차트 선택 단계로 돌아가요 */
export function StartFlow() {
  const stored = useSyncExternalStore(noSubscribe, readDraft, () => "");
  const draft = useMemo<Draft | null>(() => {
    try {
      const d = stored ? (JSON.parse(stored) as Draft) : null;
      const r = d && rawOf(d);
      return d && r && Array.isArray(r.headers) && Array.isArray(r.rows) ? d : null;
    } catch {
      return null;
    }
  }, [stored]);
  return <StartFlowInner key={draft ? "restored" : "new"} draft={draft} />;
}

function StartFlowInner({ draft }: { draft: Draft | null }) {
  const input = useRef<HTMLInputElement>(null);
  const job = useRef(0);
  const timers = useRef<number[]>([]);
  const [step, setStep] = useState<Step>(draft ? (draft.step === "editor" && !draft.editor ? 2 : draft.step) : 0);
  // 새로고침으로 돌아온 편집 상태(편집 단계에서 만든 표 · 설정) — 다른 단계로 가거나 새 파일을 올리면 버려요
  const [folder, setFolder] = useState<string | undefined>(draft?.folder);
  const [resume, setResume] = useState<EditorSnapshot | null>(draft?.step === "editor" ? (draft.editor ?? null) : null);
  const snap = useRef<EditorSnapshot | null>(draft?.step === "editor" ? (draft.editor ?? null) : null);
  const [leaving, setLeaving] = useState(false);
  const [over, setOver] = useState(false);
  const [upload, setUpload] = useState<Upload | null>(() =>
    draft && rawOf(draft) ? { name: rawOf(draft)!.name, ext: (rawOf(draft)!.name.toLowerCase().split(".").pop() ?? "").slice(0, 4), size: rawOf(draft)!.size, progress: 1, state: "done" } : null,
  );
  const [raw, setRaw] = useState<Raw | null>(draft ? rawOf(draft) : null);
  const [history, setHistory] = useState<Raw[]>([]);
  // 엑셀 시트가 둘 이상이면 데이터 확인 단계에서 시트를 바꿀 수 있어요(QA D-03)
  const [book, setBook] = useState<{ buf: ArrayBuffer; sheets: string[]; sheet: number; name: string; size: number } | null>(null);
  const [fixNote, setFixNote] = useState("");
  // 로그인하면 10MB, 아니면 5MB(lib/session 예시 로그인)
  const { session } = useSession();
  const member = !!session;
  const limitMb = uploadLimitMb(member);
  const table = useMemo(() => (raw ? rawToTable(raw) : null), [raw]);
  const issues = useMemo(() => (raw ? checkData(raw) : []), [raw]);
  const [kind, setKind] = useState<ChartType | null>(draft?.kind ?? null);
  // 이 파일을 처음 저장해 만들어진 폴더 id — 차트를 바꿔 다시 저장해도 같은 폴더에 쌓여요(QA S-06)
  const [tutorial, setTutorial] = useState(false);

  const persist = (editor: EditorSnapshot | null) => {
    if (!raw) return;
    const base = { step, kind, folder, ...(step === "editor" && editor ? { editor } : {}) };
    try {
      sessionStorage.setItem(START_DRAFT_KEY, JSON.stringify({ raw, ...base } satisfies Draft));
    } catch {
      try {
        // 표를 두 벌 담기에 모자라면 편집 표로 대신해요
        if (base.editor) sessionStorage.setItem(START_DRAFT_KEY, JSON.stringify(base satisfies Draft));
      } catch {
        /* 저장소가 막혔거나 가득 찼으면 새로고침 복원만 포기 */
      }
    }
  };
  useEffect(() => {
    persist(step === "editor" ? snap.current : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw, step, kind, folder]);
  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const go = (n: Step) => {
    setLeaving(true);
    later(() => {
      setStep(n);
      setLeaving(false);
      window.scrollTo({ top: 0 });
    }, 180);
  };

  /* 진행 막대 연출: from → to 를 ms 동안(ease-out). 다른 파일을 올리면 이전 연출은 멈춰요 */
  const animate = (id: number, from: number, to: number, ms: number) =>
    new Promise<boolean>((resolve) => {
      if (ms <= 0 || reduced()) {
        setUpload((u) => (u ? { ...u, progress: to } : u));
        return resolve(job.current === id);
      }
      const t0 = performance.now();
      const tick = (t: number) => {
        if (job.current !== id) return resolve(false);
        const k = Math.min(1, (t - t0) / ms);
        const v = from + (to - from) * (1 - Math.pow(1 - k, 3));
        setUpload((u) => (u ? { ...u, progress: v } : u));
        if (k < 1) requestAnimationFrame(tick);
        else resolve(true);
      };
      requestAnimationFrame(tick);
    });

  const read = async (file: File, method: "drop" | "picker") => {
    const id = ++job.current;
    setBook(null);
    setFolder(undefined);
    setResume(null);
    snap.current = null;
    const ext = (file.name.toLowerCase().split(".").pop() ?? "").slice(0, 4);
    setRaw(null);
    setHistory([]);
    setFixNote("");
    setKind(null);
    setUpload({ name: file.name, ext, size: file.size, progress: 0, state: "uploading" });
    // 시도 수(성공률의 분모): 다른 파일로 바꿔 중간에 멈춘 것도 1번으로 세요.
    // 정해 둔 확장자만 보내요 — 점 없는 파일은 위 ext가 파일 이름 앞 4자라서 그대로 보내면 안 돼요
    const fileType = !file.name.includes(".") ? "none" : ["csv", "xlsx", "xls", "tsv", "txt"].includes(ext) ? ext : "other";
    track("upload_start", { file_type: fileType, method });
    const fail = async (message: string, at: number) => {
      if (await animate(id, 0, at, 500)) setUpload((u) => (u ? { ...u, state: "error", message } : u));
    };
    if (ext !== "csv" && ext !== "xlsx") {
      track("upload_fail", { reason: "type", file_type: fileType, method });
      return fail(c.errors.type, 0.3);
    }
    if (file.size > limitMb * 1024 * 1024) {
      track("upload_fail", { reason: "size", file_type: ext, method, member, size_mb: Math.ceil(file.size / 1048576) });
      return fail(c.errors.size(member), 0.3);
    }
    const parsing = (async () => {
      try {
        if (ext === "csv") {
          const { text, encoding } = decodeText(await file.arrayBuffer());
          const grid = parseCsv(text);
          return grid.length - 1 > MAX_ROWS ? c.errors.rows(grid.length - 1, MAX_ROWS) : grid.length < 2 ? c.errors.empty : toRaw(file.name, file.size, grid, encoding);
        }
        const buf = await file.arrayBuffer();
        const sheets = await xlsxSheetNames(buf);
        if (sheets.length > 1 && job.current === id) setBook({ buf, sheets, sheet: 0, name: file.name, size: file.size });
        const grid = await parseXlsx(buf);
        return grid.length - 1 > MAX_ROWS ? c.errors.rows(grid.length - 1, MAX_ROWS) : grid.length < 2 ? c.errors.empty : toRaw(file.name, file.size, grid);
      } catch {
        return c.errors.read;
      }
    })();
    const [ok, result] = await Promise.all([animate(id, 0, 1, UPLOAD_MS), parsing]);
    if (!ok || job.current !== id) return;
    if (typeof result === "string") {
      track("upload_fail", { reason: result === c.errors.empty ? "empty" : "read", file_type: ext, method });
      setUpload((u) => (u ? { ...u, progress: 0.86, state: "error", message: result } : u));
      return;
    }
    markUpload();
    track("upload_file", { file_type: ext, method, rows: rowBucket(result.rows.length), cols: result.headers.length, member });
    setRaw(result);
    setUpload((u) => (u ? { ...u, progress: 1, state: "done" } : u));
  };

  /* 데이터 확인 — 고치기 · 모두 적용 · 되돌리기 */
  const applyFix = (next: Raw, note: string) => {
    if (!raw) return;
    setHistory((h) => [...h, raw]);
    setRaw(next);
    setKind(null);
    setFixNote(note);
  };
  // QA ③: 레이스는 연도가 세로(행)여야 재생돼요 — 가로 표를 그대로 고르면 안내하고 바로 바꿔 줘요(차트 선택은 유지)
  const flipForRace = () => {
    if (!raw) return;
    setHistory((h) => [...h, raw]);
    setRaw(transposeRaw(raw));
    setFixNote(c.pick.raceWideFix);
  };
  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    track("data_fix_undo");
    setHistory((h) => h.slice(0, -1));
    setRaw(prev);
    setFixNote(c.check.undone);
  };

  const changeSheet = async (i: number) => {
    if (!book || i === book.sheet) return;
    try {
      const grid = await parseXlsx(book.buf, i);
      if (grid.length < 2) return setFixNote(c.errors.empty);
      if (grid.length - 1 > MAX_ROWS) return setFixNote(c.errors.rows(grid.length - 1, MAX_ROWS));
      setBook({ ...book, sheet: i });
      setHistory([]);
      setRaw(toRaw(book.name, book.size, grid));
      setKind(null);
      setFixNote(c.check.sheetLoaded(book.sheets[i]));
    } catch {
      setFixNote(c.errors.read);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) read(f, "drop");
  };

  const reset = () => {
    job.current++;
    setBook(null);
    setFolder(undefined);
    setResume(null);
    snap.current = null;
    setUpload(null);
    setRaw(null);
    setHistory([]);
    setFixNote("");
    setKind(null);
    try {
      sessionStorage.removeItem(START_DRAFT_KEY);
    } catch {}
    if (input.current) input.current.value = "";
  };

  /* 툴로 넘어가기(메모 280): 예전 빛 번짐 전환은 빼고, 시작하기 화면이 살짝 사라진 뒤 툴이 판마다 하나씩 쌓이며 나타나요(EditorTool .tool-build) */
  const toTool = () => {
    if (!kind) return;
    snap.current = null;
    const sec = secondsSinceUpload();
    track("chart_select", { chart_type: kind, seconds_since_upload: sec, time_bucket: timeBucket(sec) });
    if (reduced()) {
      setStep("editor");
      return;
    }
    setLeaving(true);
    later(() => {
      setStep("editor");
      setLeaving(false);
    }, 180);
  };

  /* 열 종류로 그릴 수 있는 차트 판정(항목 이름 열은 아무 열이나 — 숫자 열이 하나 이상 있으면) */
  const cols = useMemo(() => {
    if (!table) return { nums: [] as number[], positive: [] as number[] };
    const nums = table.cols.map((col, i) => (col.type === "number" ? i : -1)).filter((i) => i >= 0);
    const positive = nums.filter((i) => table.rows.every((r) => r[i] === "" || num(r[i]) >= 0) && table.rows.some((r) => num(r[i]) > 0));
    return { nums, positive };
  }, [table]);
  // 12/04 새 16종은 날짜 · 출발/도착 · 숫자 열 두세 개처럼 더 필요한 열이 있어요(lib/chartColumns) — 기존 12종은 원래 규칙 그대로
  const kinds = useMemo(() => (table ? colKinds(table) : null), [table]);
  const can = (k: ChartType) => (isPlus(k) ? !!kinds && canDraw(k, kinds) : NEEDS[k].positive ? cols.positive.length > 0 : cols.nums.length > 0);
  const lackText = { "": "", pair: c.pick.needPair, positive: c.pick.needPositive, two: c.pick.needTwo, three: c.pick.needThree, dates: c.pick.needDates, flow: c.pick.needFlow, map: c.pick.needMap };
  const reason = (k: ChartType) => (isPlus(k) ? (kinds ? lackText[lackOf(k, kinds)] : "") : cols.nums.length === 0 ? c.pick.needPair : NEEDS[k].positive ? c.pick.needPositive : "");
  // 차트 고르기 화면에 들어올 때(데이터 확인에서 · 툴에서 '차트 다시 고르기'로): 이 데이터로 고를 수 있는 차트 수만 보내요
  const pickView = (from: "review" | "editor") => track("chart_pick_view", { from, available: LIVE.filter((it) => can(it.type as ChartType)).length, total: LIVE.length });
  const blocking = issues.some((i) => i.level === "error");
  const shown = issues.filter((i) => i.level !== "info" || i.fix);
  const notes = issues.filter((i) => i.level === "info" && !i.fix);
  const canAuto = issues.some((i) => i.fix?.auto);

  if (step === "editor" && (resume || (table && kind))) {
    const back = () => {
      setResume(null);
      snap.current = null;
    };
    const k = resume?.chart.kind ?? kind!;
    return (
      <EditorTool
        table={resume ? tableOf(resume.set, resume.types) : table!}
        initialKind={k}
        {...(resume
          ? {
              initialValueCol: resume.chart.value,
              initialCols: isPlus(k) ? { labelCol: resume.chart.label, valueCols: resume.chart.values, cols: resume.chart.cols ?? NO_COLS } : undefined,
              initialTitle: resume.chart.title,
              initialState: { ...resume.chart.state, labelCol: resume.chart.label, valueCols: resume.chart.values },
              chartId: resume.ids.chartId,
            }
          : {})}
        folderId={folder}
        onFolder={setFolder}
        onSnapshot={(s) => {
          snap.current = s;
          setKind(s.chart.kind);
          persist(s);
        }}
        onRepick={() => {
          back();
          pickView("editor");
          go(2);
        }}
        onNewFile={() => {
          reset();
          go(0);
        }}
        onRemoveFile={() => {
          reset();
          go(0);
        }}
      />
    );
  }

  const title = step === 0 ? c.title : step === 1 ? c.review.title : c.pick.title;
  const typeChip = (i: number) => (i === 0 ? c.check.types.label : table?.cols[i].type === "number" ? c.check.types.number : c.check.types.text);

  return (
    <>
    <section data-section="StartFlow" className="start-sky min-h-svh">
      <div className={`container-layout flex flex-col items-center pb-16 page-top text-center transition-opacity duration-200 ${leaving ? "opacity-0" : "opacity-100"}`}>
        <div key={String(step)} className="flex w-full flex-col items-center">
          <In>
            <h1 className="text-title-xl text-text-primary">
              {title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </h1>
          </In>

          {/* ── 1 파일 올리기 ── */}
          {step === 0 && (
            <In i={1} className="mt-10 w-full max-w-measure-lg">
              {upload ? (
                /* 메모 174: 올리기 시작하면 바로 파일 카드 하나로(올리기 칸과 나란히 두지 않음) — 진행 막대 → 다 올리면 큰 체크 + 크기·행·열(163) */
                <div data-clarity-mask="True" className="start-in flex items-center gap-4 rounded-3xl bg-bg-primary/90 px-6 py-5 text-left">
                  {upload.state === "done" ? <Icon name="checkCircle" size={24} className="start-pop size-9 shrink-0 text-icon-brand" /> : <FileBadge ext={upload.ext} />}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-label-md ${upload.state === "error" ? "whitespace-pre-line text-status-error" : "truncate text-text-primary"}`}>{upload.state === "error" ? upload.message : upload.name}</span>
                    {upload.state === "done" && table ? (
                      <span className="block text-caption text-text-secondary">
                        {formatBytes(table.size)} · {table.total.toLocaleString()}
                        {c.preview.rows} · {table.cols.length}
                        {c.preview.cols}
                      </span>
                    ) : upload.state === "error" ? null : (
                      <span className="mt-2 flex items-center gap-3">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-grey-100">
                          <span className={`block h-full rounded-pill bg-bg-brand`} style={{ width: `${upload.progress * 100}%` }} />
                        </span>
                        <span className="shrink-0 text-caption tabular-nums text-text-secondary">{Math.round(upload.progress * 100)}%</span>
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={reset}
                    aria-label={c.upload.remove}
                    title={c.upload.remove}
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-icon-secondary transition-colors hover:bg-bg-tertiary hover:text-icon-primary"
                  >
                    <Icon name="close" size={20} />
                  </button>
                  <p role="status" className="sr-only">
                    {upload.state === "uploading" ? c.upload.reading : upload.state === "done" ? c.upload.done : upload.message}
                  </p>
                </div>
              ) : (
                /* 메모 173: 안쪽 색 칸·경계 없이 흰 카드 하나가 곧 올리기 칸 */
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={onDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl px-6 py-12 text-center transition-[background-color,transform] duration-200 ease-[var(--ease-out-soft)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet-400 ${
                    over ? "scale-[1.02] bg-bg-primary" : "bg-bg-primary/90 hover:bg-bg-primary"
                  }`}
                >
                  <input
                    ref={input}
                    type="file"
                    accept=".csv,.xlsx"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) read(f, "picker");
                    }}
                  />
                  <Icon name="folder" size={24} className={`size-10 text-icon-brand transition-transform duration-300 ${over ? "-translate-y-1 scale-110" : ""}`} />
                  <span className="mt-2 text-title-sm text-text-primary">{over ? c.drop.over : c.drop.title}</span>
                  <span className="text-body-sm text-text-secondary">{c.drop.meta(limitMb)}</span>
                  <span className="mt-3 inline-flex h-(--control-md) items-center rounded-pill bg-bg-brand-subtle px-4 text-body-sm font-semibold text-text-brand">{c.drop.button}</span>
                </label>
              )}
              <p className="mt-4 whitespace-pre-line text-center text-body-sm text-text-secondary">{c.notice}</p>
            </In>
          )}

          {/* ── 2 데이터 확인(메모 161·167~170 + 12/01 팀 서비스 점검: 점검 결과 → 표) ── */}
          {step === 1 && table && raw && (
            <In i={1} className="mt-12 w-full max-w-card-lg">
              <div data-clarity-mask="True" className="rounded-3xl bg-bg-primary/90 px-6 py-7 text-left md:px-10 md:py-10">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-title-sm text-text-primary">{table.name}</p>
                    {book && (
                      <div className="mt-2 w-56 max-w-full">
                        <Dropdown label={c.check.sheet} value={book.sheet} onChange={(v) => void changeSheet(Number(v))} options={book.sheets.map((n, i) => ({ value: i, label: n }))} />
                      </div>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {history.length > 0 && (
                      <button type="button" onClick={undo} className="inline-flex h-10 items-center gap-1.5 rounded-pill bg-(--color-canvas) px-4 text-body-sm font-semibold text-text-secondary transition-colors hover:bg-(--color-canvas-strong) hover:text-text-primary">
                        <Icon name="undo" size={16} />
                        {c.check.undo}
                      </button>
                    )}
                    {canAuto && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = autoFix(raw);
                          if (r.applied.length) {
                            track("data_fix_apply", { fix_id: "all", mode: "all", count: r.applied.length });
                            applyFix(r.data, c.check.fixedN(r.applied.length));
                          }
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-pill bg-gradient-brand px-4 text-body-sm font-semibold text-text-on-brand hover:bg-right"
                      >
                        <Icon name="sparkle" size={16} />
                        {c.check.fixAll}
                      </button>
                    )}
                  </div>
                </div>
                <p role="status" className={`mt-3 text-body-sm font-semibold text-text-brand ${fixNote ? "" : "sr-only"}`}>
                  {fixNote}
                </p>

                {/* 점검 결과 */}
                {shown.length === 0 ? (
                  <p className="mt-6 flex items-center gap-2.5 rounded-2xl bg-bg-success-subtle px-5 py-4 text-body-md font-semibold text-status-success">
                    <Icon name="checkCircle" size={20} className="shrink-0" />
                    {c.check.ok}
                  </p>
                ) : (
                  <div className="mt-6">
                    <p className="text-body-sm font-semibold text-text-secondary">
                      {c.check.found(shown.length, blocking)} · {blocking ? c.check.blocking : c.check.passable}
                    </p>
                    <ul className="mt-3 flex flex-col gap-2">
                      {shown.map((it) => {
                        const lv = LEVEL[it.level];
                        return (
                          <li key={it.id} className={`flex flex-col gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center ${lv.bg}`}>
                            <Icon name={lv.icon} size={20} className={`shrink-0 self-start sm:self-center ${lv.tone}`} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-body-md font-semibold text-text-primary">{it.title}</span>
                              <span className="mt-0.5 block whitespace-pre-line text-body-sm text-text-secondary">{it.detail}</span>
                            </span>
                            {it.fix && (
                              <button
                                type="button"
                                onClick={() => {
                                  track("data_fix_apply", { fix_id: it.id, mode: "single" });
                                  applyFix(it.fix!.apply(raw), c.check.fixed(it.fix!.label));
                                }}
                                className="inline-flex h-10 shrink-0 items-center self-start rounded-pill bg-bg-primary px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas) sm:self-center"
                              >
                                {it.fix.label}
                              </button>
                            )}
                            {it.alt && (
                              <button
                                type="button"
                                onClick={() => applyFix(it.alt!.apply(raw), c.check.fixed(it.alt!.label))}
                                className="inline-flex h-10 shrink-0 items-center self-start rounded-pill bg-bg-primary px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas) sm:self-center"
                              >
                                {it.alt.label}
                              </button>
                            )}
                            {!it.fix && it.link && (
                              <Link
                                href={it.link.href}
                                className="inline-flex h-10 shrink-0 items-center self-start rounded-pill bg-bg-primary px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas) sm:self-center"
                              >
                                {it.link.label}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                {notes.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1">
                    {notes.map((it) => (
                      <li key={it.id} className="flex items-start gap-2 px-1 text-body-sm text-text-secondary">
                        <Icon name="info" size={16} className="mt-0.5 shrink-0 text-icon-brand" />
                        <span>
                          <span className="block font-semibold text-text-primary">{it.title}</span>
                          <span className="block whitespace-pre-line">{it.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* 표 — 열 종류(항목 · 숫자 · 텍스트) */}
                <div className="mt-8 overflow-x-auto">
                  <table className="w-max min-w-full text-left">
                    <thead>
                      <tr>
                        {table.cols.map((col, i) => (
                          <th key={i} title={col.name} className="max-w-(--table-cell-max) pb-5 pr-12 align-bottom font-normal last:pr-0">
                            {/* 메모 321: 열 종류 칩(항목 · 숫자 · 텍스트)은 열 이름 바로 옆에 */}
                            <span className="flex items-center gap-2">
                              <span className="truncate text-body-md font-semibold text-text-primary">{raw.headers[i]?.trim() ? col.name : <span className="text-text-tertiary">{col.name}</span>}</span>
                              <Chip tone={i === 0 ? "neutral" : col.type === "number" ? "brand" : "muted"}>{typeChip(i)}</Chip>
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {table.rows.slice(0, 8).map((r, ri) => (
                        <tr key={ri} className="border-t border-grey-100">
                          {r.map((v, ci) => (
                            <td key={ci} title={v || undefined} className="max-w-(--table-cell-max) truncate whitespace-nowrap py-5 pr-12 text-body-md tabular-nums text-text-primary last:pr-0">
                              {v || <span className="text-text-tertiary">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {table.rows.length > 8 && <p className="mt-4 text-caption text-text-secondary">{c.preview.more8(table.rows.length)}</p>}
                {blocking && <p className="mt-6 whitespace-pre-line text-body-sm font-semibold text-status-error">{c.check.needFix}</p>}
              </div>
            </In>
          )}

          {/* ── 3 차트 선택(메모 253: 이전 디자인 그대로 — 흰 카드 속 차트 그림 + 이름, 고르면 나머지는 흐려지고 체크) · 카드는 만들 수 있는 28종 ── */}
          {step === 2 && (
            <div className="mt-12 grid w-full max-w-card-lg grid-cols-2 gap-3 md:grid-cols-3 md:gap-4" role="group" aria-label={c.pick.title.join(" ")}>
              {LIVE.map((it, i) => {
                const t = it.type as ChartType;
                const ok = can(t);
                const on = kind === t;
                return (
                  <In key={t} i={1 + i}>
                    <button
                      type="button"
                      disabled={!ok}
                      aria-pressed={on}
                      aria-label={it.name}
                      onClick={() => setKind(t)}
                      className={`relative flex w-full flex-col rounded-3xl bg-bg-primary/90 p-3 text-left transition-[opacity,transform] duration-300 ease-[var(--ease-out-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-[0.98] disabled:cursor-not-allowed ${
                        !ok ? "opacity-45" : kind && !on ? "opacity-45 hover:opacity-80" : ""
                      }`}
                    >
                      <span className="block overflow-hidden rounded-2xl bg-bg-primary px-2 py-2">
                        <Thumb t={t} />
                      </span>
                      <span className="px-2 pb-1 pt-3 text-label-md text-text-primary">{it.name}</span>
                      {!ok && <span className="px-2 pb-1 text-caption text-text-secondary">{reason(t)}</span>}
                      {on && <Icon name="checkCircle" size={24} className="start-pop absolute right-5 top-5 size-8 text-icon-brand" />}
                    </button>
                  </In>
                );
              })}
            </div>
          )}

          {step === 2 && kind === "race" && raw && isWideYears(raw) && (
            <div role="note" className="mt-4 flex w-full max-w-card-lg flex-wrap items-center justify-between gap-3 rounded-2xl bg-bg-primary/90 px-5 py-4">
              <p className="text-body-md text-text-primary">{c.pick.raceWide}</p>
              <button type="button" onClick={flipForRace} className="inline-flex h-10 shrink-0 items-center rounded-pill bg-gradient-brand px-4 text-body-sm font-semibold text-text-on-brand hover:bg-right">
                {c.pick.raceWideFix}
              </button>
            </div>
          )}

          {/* 메모 252: 알약 버튼은 화면 바닥에 고정하지 않고 표(카드) 바로 아래 48px에 — 표를 가리지 않아요 */}
          <In i={2} className="mt-12 flex justify-center gap-2">
            {step !== 0 && (
              <Pill tone="soft" onClick={() => go(((step as number) - 1) as Step)}>
                {c.back}
              </Pill>
            )}
            {/* 12/05: 1단계에서만 '튜토리얼 보기'(이전 버튼 자리 · 같은 부드러운 알약) */}
            {step === 0 && (
              <Pill
                tone="soft"
                onClick={() => {
                  track("tutorial_open");
                  setTutorial(true);
                }}
              >
                {c.tutorial.open}
              </Pill>
            )}
            {step === 0 && (
              <Pill
                disabled={upload?.state !== "done"}
                onClick={() => {
                  // ids are fixed rule names (headers, empty-cols …), never the user's data
                  track("data_check_view", {
                    errors: issues.filter((i) => i.level === "error").length,
                    warnings: issues.filter((i) => i.level === "warn").length,
                    fixable: issues.filter((i) => i.fix).length,
                    issue_ids: issues.map((i) => i.id).join(",") || "none",
                  });
                  go(1);
                }}
              >
                {c.next}
              </Pill>
            )}
            {step === 1 && (
              <Pill
                disabled={blocking}
                onClick={() => {
                  pickView("review");
                  go(2);
                }}
              >
                {c.next}
              </Pill>
            )}
            {step === 2 && (
              <Pill disabled={!kind} onClick={toTool}>
                {c.pick.go}
              </Pill>
            )}
          </In>
        </div>
      </div>
    </section>
    {tutorial && <StartTutorial onClose={() => setTutorial(false)} />}
    </>
  );
}
