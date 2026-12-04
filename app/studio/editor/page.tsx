"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  ChartColumn,
  ChartLine,
  ChartPie,
  ChartScatter,
  Network,
  Pencil,
  Plus,
  Save,
  Shapes,
} from "lucide-react";
import { useAuthModal } from "@/components/auth-modal";
import { ChartOptionsPanel } from "@/components/chart-options-panel";
import { ChartView } from "@/components/charts/chart-view";
import { CHARTS, getChart } from "@/components/charts/registry";
import { DataGrid } from "@/components/data-grid";
import { ExportMenu } from "@/components/export-menu";
import { useLeaveGuard } from "@/components/leave-guard";
import { isMock } from "@/lib/api-client";
import { useUser } from "@/lib/auth";
import { catalogByFamily, type ChartFamily } from "@/lib/chart-catalog";
import { deepEqual } from "@/lib/deep-equal";
import { MEMBER_STORAGE_MB } from "@/lib/limits";
import {
  newId,
  overStorageLimit,
  today,
  upsertSaved,
  useSaved,
  writeSaved,
} from "@/lib/saved";
import { mirrorToServer } from "@/lib/saved-sync";
import {
  hydrateWorkspace,
  replaceDataset,
  selectChart,
  setFolderId,
  setUnsaved,
  updateChart,
  useWorkspace,
} from "@/lib/workspace";

// One small icon per family for the chart type list (the handoff draws a glyph per chart).
const FAMILY_ICON: Record<ChartFamily, typeof ChartColumn> = {
  막대형: ChartColumn,
  "선·면적형": ChartLine,
  "원형·구성형": ChartPie,
  분포형: ChartScatter,
  관계형: Network,
  기타: Shapes,
};

const fmt = (v: number) =>
  Number.isFinite(v)
    ? Math.abs(v) >= 1000
      ? Math.round(v).toLocaleString("ko-KR")
      : String(Math.round(v * 100) / 100)
    : "—";

const AUTOSAVE_MS = 60 * 1000;
const SAVE_COOLDOWN_MS = 10 * 1000;

const card = "rounded-2xl bg-[color:var(--c-bg-ffffff)]";

// Keeps long dataset names from stretching the toast.
const shorten = (text: string, max = 36) =>
  text.length > max ? `${text.slice(0, max)}…` : text;

const clock = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export default function EditorPage() {
  const user = useUser();
  const saved = useSaved(user);
  const { dataset, chart, folderId, origin, hydrated } = useWorkspace();

  const [tab, setTab] = useState<"chart" | "data">("chart");
  const [savedAt, setSavedAt] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(0);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const saveRef = useRef<(auto: boolean) => void>(() => {});
  const router = useRouter();
  const openAuth = useAuthModal();

  useEffect(() => {
    hydrateWorkspace();
  }, []);

  // The folder this work is saved in (by id once saved, otherwise by dataset name).
  const existing = dataset
    ? (saved.find((s) => s.id === folderId) ??
      saved.find((s) => s.name === dataset.name))
    : undefined;
  const existingDataset = existing?.dataset;
  const savedChart = existing?.charts.find((c) => c.id === chart?.id);
  const datasetSame = useMemo(
    () => !!dataset && !!existingDataset && deepEqual(dataset, existingDataset),
    [dataset, existingDataset],
  );
  const chartSame = useMemo(
    () => !!chart && !!savedChart && deepEqual(chart, savedChart),
    [chart, savedChart],
  );
  // Unsaved = differs from what is stored (or was never stored). Only members can save.
  const dirty = !!user && !!dataset && !!chart && !(datasetSame && chartSame);

  // Saves this chart under its dataset folder; returns true if it was saved.
  // Nothing is written when nothing changed. When a backend is connected, the request to it
  // belongs right here, after this check, so unchanged work never reaches the server.
  const performSave = (auto: boolean): boolean => {
    if (!user || !dataset || !chart || !dirty) return false;
    if (saved.some((s) => s.name === dataset.name && s.id !== existing?.id)) {
      toast.error("같은 이름의 폴더가 이미 있어요", {
        id: "save-error",
        duration: 8000,
        description: "데이터셋 이름을 바꿔 주세요.",
      });
      return false;
    }
    // The dataset is the folder; this chart is added under it (or updated if it was opened from it).
    const prev = existing?.charts ?? [];
    const charts = prev.some((c) => c.id === chart.id)
      ? prev.map((c) => (c.id === chart.id ? chart : c))
      : [...prev, chart];
    const id = existing?.id ?? newId();
    const list = upsertSaved(saved, {
      id,
      name: dataset.name,
      date: today(),
      dataset,
      charts,
      sync: existing?.sync,
    });
    if (overStorageLimit(list)) {
      toast.error(`저장 공간(${MEMBER_STORAGE_MB} MB)을 넘어요`, {
        id: "save-error",
        duration: 8000,
        description: "마이페이지에서 안 쓰는 폴더를 지워 주세요.",
      });
      return false;
    }
    if (!writeSaved(user, list)) {
      toast.error("브라우저에 저장하지 못했어요", {
        id: "save-error",
        duration: 8000,
      });
      return false;
    }
    setFolderId(id);
    toast.dismiss("save-error");
    setSavedAt(clock());
    if (!isMock)
      mirrorToServer(user, id, dataset, chart, !datasetSame, !chartSame, auto);
    if (!auto) {
      setCooldownUntil(Date.now() + SAVE_COOLDOWN_MS);
      setNow(Date.now());
      toast.success("차트를 저장했어요.", {
        id: "saved",
        duration: 2800,
        description: `${shorten(dataset.name)} 폴더 · ${shorten(chart.title || chart.type)}`,
        action: {
          label: "마이페이지에서 보기",
          onClick: () => router.push("/mypage"),
        },
      });
    }
    return true;
  };

  useEffect(() => {
    saveRef.current = (auto) => {
      performSave(auto);
    };
  });

  // Tell the rest of the app (the logout button) when there is something unsaved.
  useEffect(() => {
    setUnsaved(dirty);
    return () => setUnsaved(false);
  }, [dirty]);

  // Counts down the save button's cooldown.
  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= cooldownUntil) clearInterval(timer);
    }, 500);
    return () => clearInterval(timer);
  }, [cooldownUntil]);

  const { dialog: leaveDialog } = useLeaveGuard({
    dirty,
    onSave: () => performSave(false),
  });

  // Members get an automatic save every minute, and one whenever the tab is hidden or closed,
  // since all the work lives in this browser tab.
  useEffect(() => {
    if (!user) return;
    const timer = setInterval(() => saveRef.current(true), AUTOSAVE_MS);
    const onHide = () => {
      if (document.visibilityState === "hidden") saveRef.current(true);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [user]);

  if (!hydrated)
    return (
      <main className="px-6 py-20 text-center text-[13px] text-[color:var(--c-text-99a1b1)]">
        불러오는 중…
      </main>
    );

  if (!dataset || !chart) {
    return (
      <main className="mx-auto max-w-[560px] px-6 py-20">
        <div
          className={`${card} flex flex-col items-center gap-3 px-6 py-12 text-center`}
        >
          <p className="text-[14px] font-bold">
            {dataset ? "선택한 차트가 없어요" : "편집할 데이터셋이 없어요"}
          </p>
          <p className="text-[12px] text-[color:var(--c-text-99a1b1)]">
            먼저 데이터를 업로드하고 차트를 하나 선택해 주세요.
          </p>
          <Link
            href="/studio"
            className="mt-2 rounded-full bg-[image:var(--gradient-brand)] px-6 py-3 text-[14px] font-semibold text-white hover:opacity-90"
          >
            스튜디오로 이동
          </Link>
        </div>
      </main>
    );
  }

  const def = getChart(chart.type);
  const base = (
    chart.title ||
    dataset.headers[chart.valueCol] ||
    dataset.name
  ).replace(/[\\/:*?"<>|]/g, "_");

  const cooling = cooldownUntil > now;
  const cooldownLeft = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));

  const startRename = () => {
    setDraftName(dataset.name);
    setEditingName(true);
  };
  const commitRename = () => {
    const next = draftName.trim();
    if (next && next !== dataset.name)
      replaceDataset({ ...dataset, name: next });
    setEditingName(false);
  };

  // summary cards: how many rows feed the chart, and the average / maximum of the value column
  const nums = dataset.rows
    .map((r) => Number(String(r[chart.valueCol] ?? "").replace(/,/g, "")))
    .filter((n) => Number.isFinite(n));
  const stats = [
    ["항목 수", `${dataset.rows.length}개`],
    [
      "평균값",
      fmt(nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : NaN),
    ],
    ["최댓값", fmt(nums.length ? Math.max(...nums) : NaN)],
  ];
  const tableCols = dataset.headers.map((_, i) => i);
  const usedCols = new Set([chart.valueCol, ...(chart.extraCols ?? [])]);

  const tabBtn = (key: "chart" | "data", text: string) => (
    <button
      key={key}
      role="tab"
      aria-selected={tab === key}
      onClick={() => setTab(key)}
      className={`h-9 whitespace-nowrap rounded-lg px-5 text-[14px] font-semibold transition ${tab === key ? "bg-[color:var(--c-bg-ffffff)] text-[color:var(--c-text-0c1b4c)]" : "text-[color:var(--c-text-7b8497)] hover:text-[color:var(--c-text-0c1b4c)]"}`}
    >
      {text}
    </button>
  );

  return (
    // On wide screens the editor is exactly one screen tall (below the header) in three columns
    // like the handoff: dataset + chart types | chart, summary and table | settings. Each column scrolls itself.
    <main className="flex flex-col bg-[var(--canvas)] text-[color:var(--c-text-0c1b4c)] lg:h-[calc(100dvh-var(--header-h))] lg:overflow-hidden">
      {leaveDialog}
      <div className="grid shrink-0 items-center gap-3 bg-[color:var(--c-bg-ffffff)] px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {origin === "mypage" && (
            <Link
              href="/mypage"
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--control-subtle)] px-4 py-2 text-[13px] font-semibold text-[color:var(--c-text-4a5272)] hover:opacity-80"
            >
              <ArrowLeft size={14} /> 마이페이지
            </Link>
          )}
          <div className="min-w-0 flex-1">
            {editingName ? (
              <input
                autoFocus
                value={draftName}
                maxLength={120}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitRename();
                  if (e.key === "Escape") setEditingName(false);
                }}
                aria-label="데이터셋 이름"
                className="w-full rounded-md border border-[color:var(--violet-500)] bg-[color:var(--c-bg-ffffff)] px-2 py-1 text-[16px] font-bold outline-none"
              />
            ) : (
              <button
                onClick={startRename}
                title={`${dataset.name}\n클릭해서 이름 변경`}
                aria-label={`데이터셋 이름: ${dataset.name}. 클릭해서 이름 변경`}
                className="group flex w-full min-w-0 items-center gap-1.5 text-left"
              >
                <span className="truncate text-[16px] font-bold">
                  {dataset.name}
                </span>
                <Pencil
                  size={12}
                  className="shrink-0 text-[color:var(--c-text-9aa1b8)] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
                />
              </button>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="보기 전환"
          className="grid grid-cols-2 gap-1 justify-self-center rounded-xl bg-[var(--canvas)] p-1"
        >
          {tabBtn("chart", "차트")}
          {tabBtn("data", "데이터셋")}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {user && (
            <span
              className="mr-1 hidden text-[11px] text-[color:var(--c-text-99a1b1)] xl:inline"
              aria-live="polite"
            >
              {dirty
                ? "저장되지 않은 변경 사항 · 1분마다 자동 저장"
                : savedAt
                  ? `${savedAt} 저장됨`
                  : "변경 사항 없음"}
            </span>
          )}
          {user ? (
            <button
              onClick={() => performSave(false)}
              disabled={!dirty || cooling}
              className="flex items-center gap-1.5 rounded-full bg-[var(--control-subtle)] px-5 py-2 text-[13px] font-semibold text-[color:var(--c-text-0c1b4c)] hover:opacity-80 disabled:cursor-not-allowed disabled:text-[color:var(--c-text-7b8497)] disabled:hover:opacity-100"
            >
              {!dirty ? (
                <>
                  <Check size={14} /> 저장됨
                </>
              ) : cooling ? (
                <>
                  <Save size={14} /> {cooldownLeft}초 후 저장 가능
                </>
              ) : (
                <>
                  <Save size={14} /> 저장
                </>
              )}
            </button>
          ) : (
            <div className="rounded-full bg-[var(--control-subtle)] px-4 py-2 text-[12px] text-[color:var(--c-text-7b8497)]">
              회원가입하면 차트를 저장하고 다시 편집할 수 있어요 ·{" "}
              <button
                onClick={() => openAuth("signup")}
                className="font-bold text-[color:var(--sel-fg)] hover:underline"
              >
                회원가입
              </button>
            </div>
          )}
          <ExportMenu
            getSvg={() => box.current?.querySelector("svg") ?? null}
            dataset={dataset}
            baseName={base}
            member={!!user}
            spec={chart ?? undefined}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto lg:grid lg:grid-cols-[248px_minmax(0,1fr)_320px] lg:gap-0 lg:overflow-hidden">
        {/* left: the dataset and the chart types (a one-line scroller under 1024px) */}
        <aside className="flex flex-col gap-6 bg-[color:var(--c-bg-ffffff)] px-4 py-5 lg:mt-px lg:overflow-y-auto">
          <div className="hidden lg:block">
            <p className="px-2 text-[13px] font-semibold text-[color:var(--c-text-99a1b1)]">
              데이터셋
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              <li
                className="rounded-xl bg-[color:var(--sel-bg)] px-3 py-2.5 text-[14px] font-semibold text-[color:var(--sel-fg)]"
                title={dataset.name}
              >
                <span className="block truncate">{dataset.name}</span>
              </li>
              {origin !== "mypage" && (
                <li>
                  <Link
                    href="/studio"
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[14px] text-[color:var(--c-text-7b8497)] transition hover:bg-[var(--control-subtle)] hover:text-[color:var(--c-text-0c1b4c)]"
                  >
                    <Plus size={16} className="shrink-0" />
                    파일 변경
                  </Link>
                </li>
              )}
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <p className="px-2 text-[13px] font-semibold text-[color:var(--c-text-99a1b1)]">
              차트 유형
            </p>
            <div className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
              {catalogByFamily().map((g) => {
                const Icon = FAMILY_ICON[g.family];
                return (
                  <div key={g.family} className="contents lg:block">
                    <p className="hidden px-2 text-[12px] text-[color:var(--c-text-99a1b1)] lg:block">
                      {g.family}
                    </p>
                    <div
                      className="contents lg:mt-1.5 lg:flex lg:flex-col lg:gap-0.5"
                      role="group"
                      aria-label={g.family}
                    >
                      {g.items.map((it) => {
                        const on = chart.type === it.ko;
                        const ready = CHARTS.some((d) => d.type === it.ko);
                        if (!ready)
                          return (
                            <span
                              key={it.ko}
                              className="hidden shrink-0 items-center gap-3 rounded-xl px-2.5 py-2 text-[14px] text-[color:var(--c-text-99a1b1)] opacity-50 lg:flex"
                              title="준비 중이에요"
                            >
                              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--control-subtle)]">
                                <Icon size={16} />
                              </span>
                              <span className="min-w-0 truncate">{it.ko}</span>
                            </span>
                          );
                        return (
                          <button
                            key={it.ko}
                            type="button"
                            aria-pressed={on}
                            onClick={() => selectChart(it.ko)}
                            className={`flex shrink-0 items-center gap-3 rounded-xl px-2.5 py-2 text-left text-[14px] transition ${on ? "bg-[color:var(--sel-bg)] font-bold text-[color:var(--sel-fg)]" : "text-[color:var(--c-text-0c1b4c)] hover:bg-[var(--control-subtle)]"}`}
                          >
                            <span
                              className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${on ? "bg-[color:var(--c-bg-ffffff)] text-[color:var(--sel-fg)]" : "bg-[var(--control-subtle)] text-[color:var(--c-text-7b8497)]"}`}
                            >
                              <Icon size={16} />
                            </span>
                            <span className="min-w-0 truncate">{it.ko}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* center: chart card + summary + table preview, or the dataset tab */}
        <section className="flex min-w-0 flex-col p-4 md:p-6 lg:overflow-y-auto">
          {tab === "data" ? (
            <div className="rounded-xl bg-[color:var(--c-bg-ffffff)] p-4 sm:p-6">
              <DataGrid
                dataset={dataset}
                spec={chart}
                onDataset={replaceDataset}
                onSpec={updateChart}
              />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-4">
              <div className="flex flex-col gap-4 xl:flex-row">
                <div className="min-w-0 flex-1 overflow-hidden rounded-xl bg-[color:var(--c-bg-ffffff)] p-4">
                  <div ref={box} className="overflow-hidden rounded-lg">
                    <ChartView dataset={dataset} spec={chart} />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 xl:flex xl:w-56 xl:flex-col">
                  {stats.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex min-w-0 flex-1 flex-col justify-center rounded-xl bg-[color:var(--c-bg-ffffff)] px-4 py-4 sm:px-6 sm:py-5"
                    >
                      <p className="text-[13px] text-[color:var(--c-text-7b8497)]">
                        {k}
                      </p>
                      <p className="mt-1.5 truncate text-[18px] font-bold tabular-nums 2xl:text-[24px]">
                        {v}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="shrink-0 overflow-x-auto rounded-xl bg-[color:var(--c-bg-ffffff)] px-2">
                <table className="w-max min-w-full text-left">
                  <thead className="sticky top-0 bg-[color:var(--c-bg-ffffff)]">
                    <tr className="border-b border-[color:var(--c-border-e5e8f0)]">
                      {tableCols.map((i) => (
                        <th
                          key={i}
                          title={dataset.headers[i]}
                          className={`max-w-[240px] truncate whitespace-nowrap px-6 pb-3 pt-5 text-[13px] font-semibold ${usedCols.has(i) ? "text-[color:var(--sel-fg)]" : "text-[color:var(--c-text-99a1b1)]"}`}
                        >
                          {dataset.headers[i]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dataset.rows.slice(0, 6).map((r, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-[color:var(--c-border-edf0f5)] last:border-b-0"
                      >
                        {tableCols.map((ci) => (
                          <td
                            key={ci}
                            title={r[ci] || undefined}
                            className={`h-14 max-w-[240px] truncate whitespace-nowrap px-6 text-[14px] tabular-nums ${usedCols.has(ci) ? "font-semibold" : "text-[color:var(--c-text-7b8497)]"}`}
                          >
                            {r[ci] || "—"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {dataset.rows.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setTab("data")}
                    className="w-full py-4 text-[13px] font-semibold text-[color:var(--c-text-7b8497)] transition hover:text-[color:var(--c-text-0c1b4c)]"
                  >
                    데이터셋 {dataset.rows.length.toLocaleString()}행 모두 보기
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* right: chart settings */}
        {tab === "chart" && (
          <aside
            className="flex flex-col bg-[color:var(--c-bg-ffffff)] px-5 py-6 lg:mt-px lg:overflow-y-auto"
            aria-label="차트 설정"
          >
            <h2 className="pb-3 text-[16px] font-bold">차트 설정</h2>
            <ChartOptionsPanel
              spec={chart}
              dataset={dataset}
              def={def}
              onChange={updateChart}
            />
          </aside>
        )}
      </div>
    </main>
  );
}
