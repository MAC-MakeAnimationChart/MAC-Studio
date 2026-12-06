"use client";

import Link from "next/link";
import { toast } from "sonner";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { DataChart, DEFAULT_OPTS } from "./DataChart";
import { isPlus, kindDefaults } from "./DataChartPlus";
import { NO_COLS, plusData } from "@/lib/chartColumns";
import { EditorTool } from "./EditorTool";
import { inferCols, type Table } from "@/lib/readTable";
import { isRound, NEEDS, typeName } from "@/lib/chartCatalog";
import { deleteSaved, signOut, useSavedSets, useSession } from "@/lib/session";
import { refreshFromServer, usePullState } from "@/lib/saved-pull";
import { Spinner } from "@/components/ui/Spinner";
import { START_DRAFT_KEY } from "@/lib/storage-keys";
import { storageText } from "@/content/common";
import { myPage as c, startPage, type MyChart, type MyDataset } from "@/content/pages";

/**
 * MyPage — 마이페이지(임시, 팀 화면 screen-08 구성 + 편집 툴과 같은 토스 문법).
 *  위: 제목 · 계정 · 설명 → 요약 3칸(데이터셋 · 차트 · 저장 공간 30MB 막대) → 저장 안내
 *  아래: 왼쪽 흰 판(데이터셋 검색 + 폴더 목록, 고른 폴더는 연보라 면) / 오른쪽 흰 판(폴더 이름 · 저장일 · 행·열 · 차트 수,
 *        '+ 새 차트 만들기' · 데이터셋 삭제, 차트 카드 2열: 회색 면 위 차트 미리보기 · 제목 · 종류 · 편집 · 삭제)
 * 편집을 누르면 그 차트를 편집 툴로 열어요(값 열·제목 그대로, '마이페이지로'로 돌아와요).
 * 삭제는 확인 창(제목 · 되돌릴 수 없다는 안내 · 취소/삭제)을 거쳐요.
 * 12/02 로그인 상태(lib/session 예시 로그인): 로그인 전에는 로그인 안내, 로그인하면 편집 툴에서 저장한 차트(이 브라우저) + 예시 데이터셋.
 *  저장한 차트를 지우면 브라우저에서도 지워져요. 예시 데이터셋은 이 화면에서만 사라져요.
 * 메모 295: 바탕은 흰색, 판·차트 카드는 흰 면 + 옅은 테두리(border-default). 메모 293: 편집 · 차트 삭제도 위 데이터셋 삭제와 같은 회색 면.
 */
type Confirm = { type: "chart"; setId: string; chartId: string } | { type: "set"; setId: string } | null;

/** QA S-13: 폴더의 '새 차트 만들기' — 같은 데이터로 /start의 차트 선택 단계부터 시작해요(파일을 다시 올리지 않음). 저장하면 같은 폴더에 차트가 쌓여요 */
const startFrom = (d: MyDataset) => {
  try {
    sessionStorage.setItem(START_DRAFT_KEY, JSON.stringify({ raw: { name: d.name, size: bytes(d), headers: d.head, rows: d.rows }, step: 2, kind: null, folder: d.id }));
  } catch {
    /* 저장소가 막혔으면 /start 업로드 단계로 가요 */
  }
};
const toTable = (d: MyDataset): Table => ({
  name: d.name,
  size: bytes(d),
  cols: inferCols(d.head, d.rows).map((col, i) => ({ ...col, name: d.head[i] ?? col.name })),
  rows: d.rows,
  total: d.rows.length,
});
/** 저장 공간 = 표를 CSV로 적었을 때의 바이트(예시 데이터라 실제 계산값) */
function bytes(d: MyDataset) {
  return new TextEncoder().encode([d.head, ...d.rows].map((r) => r.join(",")).join("\n")).length;
}

function ChartPreview({ set, chart }: { set: MyDataset; chart: MyChart }) {
  // QA S-12: 저장한 행 범위 · 정렬 · 표시 개수를 편집 화면과 같은 규칙으로 적용해요
  const st = chart.state ?? {};
  const inChart = (r: number) => (st.rowMode === "pick" ? (st.picked ?? []).includes(r) : r >= (st.rowFrom ?? 1) - 1 && r <= (st.rowTo ?? set.rows.length) - 1);
  const sort = st.sort ?? 0;
  const count = Number(st.count) > 0 ? Number(st.count) : 0;
  const opts0 = { ...DEFAULT_OPTS, ...(st.opts ?? {}), showTitle: false, values: false };
  // 12/04 새 16종: 편집 툴과 같은 정리(lib/chartColumns)로 저장한 열 그대로 그려요
  if (isPlus(chart.kind)) {
    const d = plusData(toTable(set), chart.kind, set.rows.filter((_, i) => inChart(i)), chart.label ?? 0, chart.values?.length ? chart.values : [chart.value], chart.cols ?? NO_COLS, sort, count);
    return <DataChart kind={chart.kind} {...d} title={chart.title} valueName={set.head[chart.value] ?? ""} bg="var(--color-bg-primary)" opts={{ ...opts0, ...kindDefaults(chart.kind) }} crop />;
  }
  const need = NEEDS[chart.kind];
  const vcs = chart.values?.length ? chart.values : [chart.value];
  const multi = !!need.multi && vcs.length > 1;
  const num = (v?: string) => Number((v ?? "").replace(/,/g, ""));
  const cell = (r: string[], ci: number) => ((r[ci] ?? "").trim() === "" || !Number.isFinite(num(r[ci])) ? NaN : num(r[ci]));
  const lc = chart.label ?? 0;
  let rows = set.rows.map((r, i) => ({ r, i })).filter(({ i }) => inChart(i));
  const v0 = (x: { r: string[] }) => (need.multi ? vcs.reduce((n, ci) => n + (Number.isFinite(cell(x.r, ci)) ? cell(x.r, ci) : 0), 0) : num(x.r[chart.value]));
  if (!need.multi) rows = rows.filter(({ r }) => Number.isFinite(cell(r, chart.value)));
  if (need.autoSort || (need.sort && sort === 1)) rows = [...rows].sort((a, b) => v0(b) - v0(a));
  else if (need.sort) {
    if (sort === 2) rows = [...rows].sort((a, b) => v0(a) - v0(b));
    if (sort === 3) rows = [...rows].sort((a, b) => (a.r[lc] ?? "").localeCompare(b.r[lc] ?? "", "ko", { numeric: true }));
    if (sort === 4) rows = [...rows].sort((a, b) => (b.r[lc] ?? "").localeCompare(a.r[lc] ?? "", "ko", { numeric: true }));
  }
  if (count > 0) rows = rows.slice(0, count);
  rows = rows.slice(0, isRound(chart.kind) ? 400 : chart.kind === "line" || chart.kind === "area" || chart.kind === "stackArea" ? 5000 : 30);
  const ec = st.errorCol ?? -1;
  return (
    <DataChart
      kind={chart.kind}
      labels={rows.map(({ r }) => r[lc] || "—")}
      values={rows.map(({ r }) => cell(r, chart.value))}
      series={multi ? vcs.map((ci) => ({ name: set.head[ci], values: rows.map(({ r }) => cell(r, ci)) })) : undefined}
      errors={chart.kind === "errorBar" && ec >= 0 ? rows.map(({ r }) => num(r[ec]) || 0) : undefined}
      title={chart.title}
      valueName={set.head[chart.value]}
      bg="var(--color-bg-primary)"
      otherLabel={startPage.editor.other}
      opts={{ ...opts0, legend: chart.kind === "pie" || chart.kind === "donut" || multi }}
      crop
    />
  );
}

/** 확인 창(토스 Alert Dialog 문법): 가운데 흰 판 · 제목 · 안내 · 취소(회색 면)/삭제(빨강) */
function ConfirmDialog({ title, lead, onOk, onCancel }: { title: string; lead: string; onOk: () => void; onCancel: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-(--z-editor) flex items-center justify-center p-5">
      <button type="button" aria-label={c.confirm.cancel} onClick={onCancel} className="absolute inset-0 bg-bg-inverse/40" style={{ animation: "editor-fade 0.2s ease both" }} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-lead" className="menu-in relative w-full max-w-card-md rounded-2xl bg-bg-primary p-6">
        <p id="confirm-title" className="text-title-sm font-bold text-text-primary">
          {title}
        </p>
        <p id="confirm-lead" className="mt-2 whitespace-pre-line text-body-md text-text-secondary">
          {lead}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" onClick={onCancel} className="h-12 rounded-md bg-(--color-canvas) text-body-md font-semibold text-text-primary hover:bg-(--color-canvas-strong)">
            {c.confirm.cancel}
          </button>
          <button ref={ok} type="button" onClick={onOk} className="h-12 rounded-md bg-bg-danger text-body-md font-semibold text-text-on-brand transition-[filter] hover:brightness-95">
            {c.confirm.ok}
          </button>
        </div>
      </div>
    </div>
  );
}

export function MyPage() {
  const { session, ready } = useSession();
  // 12/05 MAC-Studio 이식: 예시 데이터셋 없이 실제로 저장한 것만 보여 줘요(팀 원칙 '화면에 거짓 없애기') — 가장 최근 폴더가 먼저 열려요
  const sets = useSavedSets();
  // QA S-03: 서버가 원본이에요 — 들어올 때 서버 목록을 가져와 이 브라우저 사본을 맞춰요
  const pull = usePullState();
  const email = session?.email;
  useEffect(() => {
    if (email) void refreshFromServer(email);
  }, [email]);
  const [sel, setSel] = useState("");
  const [q, setQ] = useState("");
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [editing, setEditing] = useState<{ set: MyDataset; chart: MyChart } | null>(null);

  const shown = useMemo(() => sets.filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())), [sets, q]);
  // 검색으로 고른 폴더가 목록에서 빠지면 남은 첫 폴더를 보여 줘요
  const current = shown.find((d) => d.id === sel) ?? shown[0] ?? null;
  const chartCount = sets.reduce((n, d) => n + d.charts.length, 0);
  const usedBytes = pull.summary?.storageUsedBytes ?? sets.reduce((n, d) => n + bytes(d), 0);
  const usedMb = usedBytes / 1024 / 1024;

  // QA S-05: 서버에 저장된 것은 서버에서 먼저 지우고, 실패하면 목록에 그대로 둬요
  const doDelete = async () => {
    if (!confirm) return;
    const target = confirm;
    const ok = await deleteSaved(target.type === "set" ? { type: "set", setId: target.setId } : { type: "chart", setId: target.setId, chartId: target.chartId });
    setConfirm(null);
    if (!ok) return void toast.error("삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    // 저장 목록이 바뀌면 위 sets가 따라 바뀌어요
    if (target.type === "set") setSel(sets.find((d) => d.id !== target.setId)?.id ?? "");
  };

  // 로그인 상태를 읽기 전에는 비워 둬요(로그인 안내가 잠깐 보였다 사라지지 않게)
  if (!ready) return <section data-section="MyPage" className="min-h-svh bg-bg-primary page-top-app" />;

  if (!session) {
    return (
      <section data-section="MyPage" className="min-h-svh bg-bg-primary pb-24 page-top-app">
        <div className="container-layout">
          <h1 className="text-title-xl text-text-primary">{c.title}</h1>
          <div className="start-in mt-8 flex flex-col items-center rounded-xl border border-border-default bg-bg-primary px-6 py-20 text-center">
            <Icon name="folder" size={24} className="size-12 text-grey-400" />
            <p className="mt-4 text-title-sm font-bold">{c.gate.title}</p>
            <p className="mt-2 whitespace-pre-line text-body-md text-text-secondary">{c.gate.lead}</p>
            <div className="mt-6 flex gap-2">
              <Link href="/login?next=/mypage" className="inline-flex h-12 items-center rounded-md bg-gradient-brand px-5 text-body-md font-semibold text-text-on-brand hover:bg-right">
                {c.gate.login}
              </Link>
              <Link href="/signup?next=/mypage" className="inline-flex h-12 items-center rounded-md bg-(--color-canvas) px-5 text-body-md font-semibold text-text-primary hover:bg-(--color-canvas-strong)">
                {c.gate.signup}
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (editing) {
    return (
      <EditorTool
        table={toTable(editing.set)}
        initialKind={editing.chart.kind}
        initialValueCol={editing.chart.value}
        initialCols={isPlus(editing.chart.kind) ? { labelCol: editing.chart.label ?? 0, valueCols: editing.chart.values?.length ? editing.chart.values : [editing.chart.value], cols: editing.chart.cols ?? NO_COLS } : undefined}
        initialTitle={editing.chart.title}
        folderId={editing.set.id}
        chartId={editing.chart.id}
        initialState={{ ...editing.chart.state, labelCol: editing.chart.label ?? 0, valueCols: editing.chart.values?.length ? editing.chart.values : [editing.chart.value] }}
        backLabel={c.back}
        onRepick={() => setEditing(null)}
        onNewFile={() => {
          window.location.href = "/start";
        }}
      />
    );
  }

  return (
    <section data-section="MyPage" className="min-h-svh bg-bg-primary pb-24 page-top-app">
      <div className="container-layout">
        {/* 제목 */}
        {/* 메모 216·217: 계정·설명 줄과 '예시 화면' 칩은 뺐어요 — 제목만 */}
        {/* 로그인한 상태: 오른쪽 끝에 로그아웃 */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-title-xl text-text-primary">{c.title}</h1>
          <div className="flex items-center gap-1">
            <button type="button" onClick={signOut} className="h-10 rounded-md px-4 text-body-sm font-semibold text-text-secondary transition-colors hover:bg-(--color-canvas) hover:text-text-primary">
              {c.logout}
            </button>
            {/* QA S-07: 탈퇴 화면으로 가는 길 */}
            <Link href="/withdraw" className="inline-flex h-10 items-center rounded-md px-4 text-body-sm text-text-tertiary transition-colors hover:bg-(--color-canvas) hover:text-text-primary">
              회원 탈퇴
            </Link>
          </div>
        </div>

        {/* 요약 3칸 */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-border-default bg-bg-primary px-6 py-5">
            <p className="text-body-sm text-text-secondary">{c.stats.datasets}</p>
            <p className="mt-1.5 text-title-lg font-bold tabular-nums">
              {sets.length}
              {c.chartsUnit}
            </p>
          </div>
          <div className="rounded-xl border border-border-default bg-bg-primary px-6 py-5">
            <p className="text-body-sm text-text-secondary">{c.stats.charts}</p>
            <p className="mt-1.5 text-title-lg font-bold tabular-nums">
              {chartCount}
              {c.chartsUnit}
            </p>
          </div>
          <div className="rounded-xl border border-border-default bg-bg-primary px-6 py-5">
            <div className="flex items-baseline justify-between">
              <p className="text-body-sm text-text-secondary">{c.stats.storage}</p>
              <p className="text-body-sm tabular-nums text-text-secondary">
                {storageText(usedBytes)}
              </p>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-pill bg-(--color-canvas)" role="progressbar" aria-label={c.stats.storage} aria-valuemin={0} aria-valuemax={c.stats.limitMb} aria-valuenow={Number(usedMb.toFixed(2))}>
              <div className="h-full min-w-2.5 rounded-pill bg-bg-brand" style={{ width: `${Math.min(100, (usedMb / c.stats.limitMb) * 100)}%` }} />
            </div>
          </div>
        </div>

        {pull.state === "error" && (
          <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-default bg-bg-error-subtle px-5 py-4">
            <p className="text-body-md text-status-error">{pull.message}</p>
            <button type="button" onClick={() => email && void refreshFromServer(email)} className="h-10 rounded-md bg-bg-primary px-4 text-body-sm font-semibold text-text-primary hover:bg-(--color-canvas)">
              {c.sync.retry}
            </button>
          </div>
        )}

        {sets.length === 0 && pull.state === "loading" ? (
          <div className="mt-8 flex flex-col items-center rounded-xl border border-border-default bg-bg-primary px-6 py-20 text-center">
            <Spinner size="lg" label={c.sync.loading} />
            <p className="mt-4 text-body-md text-text-secondary">{c.sync.loading}</p>
          </div>
        ) : sets.length === 0 && pull.state === "error" ? null : sets.length === 0 ? (
          /* 빈 상태 */
          <div className="start-in mt-8 flex flex-col items-center rounded-xl border border-border-default bg-bg-primary px-6 py-20 text-center">
            <Icon name="folder" size={24} className="size-12 text-grey-400" />
            <p className="mt-4 text-title-sm font-bold">{c.empty.title}</p>
            <p className="mt-2 whitespace-pre-line text-body-md text-text-secondary">{c.empty.lead}</p>
            <Link href="/start" className="mt-6 inline-flex h-12 items-center gap-1.5 rounded-md bg-gradient-brand px-5 text-body-md font-semibold text-text-on-brand hover:bg-right">
              <Icon name="plus" size={20} />
              {c.empty.action}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
            {/* 왼쪽: 데이터셋 폴더 */}
            <aside className="rounded-xl border border-border-default bg-bg-primary p-3 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <label className="relative block">
                <span className="sr-only">{c.search}</span>
                <Icon name="search" size={20} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-icon-secondary" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={c.search}
                  className="h-11 w-full rounded-md bg-(--color-canvas) pl-10 pr-3 text-body-md [&::-webkit-search-cancel-button]:hidden text-text-primary outline-none placeholder:text-text-tertiary focus-visible:ring-2 focus-visible:ring-violet-400"
                />
              </label>
              <ul className="mt-2 flex flex-col gap-1">
                {shown.map((d) => {
                  const on = current?.id === d.id;
                  return (
                    <li key={d.id}>
                      <button
                        type="button"
                        aria-current={on ? "true" : undefined}
                        onClick={() => setSel(d.id)}
                        className={`flex w-full items-center gap-3 rounded-md px-3 py-3 text-left transition-colors ${on ? "bg-violet-50" : "hover:bg-(--color-canvas)"}`}
                      >
                        <Icon name="folder" size={20} className={`shrink-0 ${on ? "text-icon-brand" : "text-icon-secondary"}`} />
                        {/* 메모 294: 저장일 · 차트 수 줄은 뺐어요 */}
                        <span className={`min-w-0 flex-1 truncate text-body-md ${on ? "font-bold text-text-brand" : "font-semibold text-text-primary"}`}>{d.name}</span>
                      </button>
                    </li>
                  );
                })}
                {shown.length === 0 && (
                  <li className="px-3 py-6 text-center">
                    <p className="text-body-sm font-semibold text-text-primary">{c.noResult.title}</p>
                    <p className="mt-1 text-body-sm text-text-secondary">{c.noResult.lead}</p>
                  </li>
                )}
              </ul>
            </aside>

            {/* 오른쪽: 고른 폴더의 차트 */}
            {current && (
              <div key={current.id} className="editor-swap rounded-xl border border-border-default bg-bg-primary p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-title-md font-bold text-text-primary">{current.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href="/start" onClick={() => startFrom(current)} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-gradient-brand px-4 text-body-sm font-semibold text-text-on-brand hover:bg-right">
                      {/* 메모 323: 버튼 안 + 아이콘 삭제 */}
                      {c.newChart}
                    </Link>
                    <button
                      type="button"
                      aria-label={c.deleteSet}
                      title={c.deleteSet}
                      onClick={() => setConfirm({ type: "set", setId: current.id })}
                      className="flex size-10 items-center justify-center rounded-md bg-(--color-canvas) text-icon-secondary transition-colors hover:bg-(--color-canvas-strong) hover:text-status-error"
                    >
                      <Icon name="trash" size={20} />
                    </button>
                  </div>
                </div>

                {current.charts.length === 0 ? (
                  <div className="mt-6 flex flex-col items-center rounded-lg bg-(--color-canvas) px-6 py-12 text-center">
                    <p className="text-body-md font-semibold text-text-primary">{c.emptySet.title}</p>
                    <p className="mt-1 text-body-md text-text-secondary">{c.emptySet.lead}</p>
                    <Link href="/start" onClick={() => startFrom(current)} className="mt-5 inline-flex h-10 items-center rounded-md bg-bg-primary px-4 text-body-sm font-semibold text-text-primary hover:bg-(--color-canvas-strong)">
                      {c.emptySet.action}
                    </Link>
                  </div>
                ) : (
                  <Reveal>
                  <ul className="mt-6 grid gap-4 md:grid-cols-2">
                    {current.charts.map((ch, k) => (
                      <li key={ch.id} className="rv-child rounded-lg border border-border-default bg-bg-primary p-3" style={{ "--i": k } as React.CSSProperties}>
                        <button type="button" onClick={() => setEditing({ set: current, chart: ch })} aria-label={`${ch.title} ${c.edit}`} className="block w-full overflow-hidden rounded-md bg-bg-primary transition-transform duration-200 hover:scale-[1.01]">
                          <ChartPreview set={current} chart={ch} />
                        </button>
                        <div className="flex items-center gap-3 px-2 pb-1 pt-3">
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-body-md font-bold text-text-primary">{ch.title}</span>
                            <span className="block text-caption text-text-secondary">{typeName(ch.kind)}</span>
                          </span>
                          <button type="button" onClick={() => setEditing({ set: current, chart: ch })} className="h-9 rounded-md bg-(--color-canvas) px-3 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong)">
                            {c.edit}
                          </button>
                          <button
                            type="button"
                            aria-label={`${ch.title} 삭제`}
                            title={c.deleteChart}
                            onClick={() => setConfirm({ type: "chart", setId: current.id, chartId: ch.id })}
                            className="flex size-9 items-center justify-center rounded-md bg-(--color-canvas) text-icon-secondary transition-colors hover:bg-(--color-canvas-strong) hover:text-status-error"
                          >
                            <Icon name="trash" size={20} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  </Reveal>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          title={confirm.type === "set" ? c.confirm.set : c.confirm.chart}
          lead={confirm.type === "set" ? c.confirm.setLead : c.confirm.chartLead}
          onOk={doDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </section>
  );
}
