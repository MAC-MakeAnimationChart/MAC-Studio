"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type ReactNode, type RefObject } from "react";
import { Logo } from "@/components/brand/logo";
import { ChartGlyph } from "@/components/ui/ChartGlyph";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { limits } from "@/content/common";
import { header, nav } from "@/content/home";
import { startPage as c } from "@/content/pages";
import { byFamily, LIVE, samplePreview, type ChartType } from "@/lib/chartCatalog";
import { formatBytes } from "@/lib/readTable";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { DataChart, DEFAULT_OPTS } from "./DataChart";
import { kindDefaults } from "./DataChartPlus";
import { ScaleBox } from "./ScaleBox";
import { track } from "@/lib/track";

/**
 * StartTutorial — 시작하기 1단계 '튜토리얼 보기'(12/05 사용자 요청, 레퍼런스 mac_fin.html 첫 화면 연출 문법).
 *  왼쪽: 브라우저 창 안에서 실제 시작하기 화면(올리기 → 확인 → 선택 → 편집 → 다운로드)을 줄여서 자동 재생 — 커서가 움직이고 눌러요.
 *        화면은 실제 StartFlow · EditorTool과 같은 토큰 · 클래스 · 문구로 1280×800에 그리고 ScaleBox로 통째로 줄여요.
 *  오른쪽: 단계 번호 · 제목 · 방법. 누르면 그 단계로, 이전 · 다음, 자동 재생 멈추기(움직임 5초 이상 → 멈춤 버튼 필요).
 *  움직임 줄이기: 자동 재생 없이 각 단계의 마지막 장면만 보여요.
 */
const tu = c.tutorial;
const ed = c.editor;
const demo = tu.demo;
const W = 1280; // 그림 판 원래 크기(노트북 화면) — 칸에 맞춰 통째로 줄여요
const H = 800;
const HOLD = 1000; // 한 단계가 끝난 뒤 다음 단계로 넘어가기 전 멈춤(ms)

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** 누르는 순간(약 0.2초) 살짝 눌려요 */
const pressed = (t: number, at: number) => t >= at && t < at + 0.035;
const num = (v: string) => v.replace(/[^\d.-]/g, "");

/* ── 커서: 표시한 칸(data-aim)을 찾아 그 가운데로 움직이고 눌러요 ── */
type Key = { t: number; aim: string; click?: boolean };
function Cursor({ path, t, root }: { path: Key[]; t: number; root: RefObject<HTMLDivElement | null> }) {
  const el = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const seen = useRef(new Map<string, { x: number; y: number }>());

  useLayoutEffect(() => {
    const box = root.current;
    const cur = el.current;
    if (!box || !cur || !tip.current || !ring.current) return;
    if (t < 0 || path.length === 0) {
      cur.style.opacity = "0";
      return;
    }
    const R = box.getBoundingClientRect();
    const k = R.width / W || 1;
    // 눌러서 사라진 칸(올리기 칸 등)은 마지막으로 본 자리를 써요
    const at = (aim: string) => {
      const n = box.querySelector<HTMLElement>(`[data-aim="${aim}"]`);
      if (n) {
        const r = n.getBoundingClientRect();
        seen.current.set(aim, { x: (r.left - R.left + r.width / 2) / k, y: (r.top - R.top + r.height / 2) / k });
      }
      return seen.current.get(aim) ?? { x: W / 2, y: H / 2 };
    };
    const first = path[0];
    const last = path[path.length - 1];
    const i = path.findIndex((p) => p.t > t);
    let x: number;
    let y: number;
    if (i === 0) {
      const p = at(first.aim);
      const k2 = 1 - easeOut(seg(t, first.t - 0.1, first.t));
      x = p.x + 90 * k2;
      y = p.y + 70 * k2;
    } else if (i === -1) {
      ({ x, y } = at(last.aim));
    } else {
      const a = at(path[i - 1].aim);
      const b = at(path[i].aim);
      const m = easeIO(seg(t, path[i - 1].t, path[i].t));
      x = a.x + (b.x - a.x) * m;
      y = a.y + (b.y - a.y) * m;
    }
    const show = t < first.t ? seg(t, first.t - 0.1, first.t - 0.04) : 1 - seg(t, last.t + 0.08, last.t + 0.14);
    const hit = path.find((p) => p.click && t >= p.t && t < p.t + 0.08);
    const d = hit ? (t - hit.t) / 0.08 : 1;
    cur.style.opacity = String(show);
    cur.style.transform = `translate(${x}px, ${y}px)`;
    tip.current.style.transform = hit && d < 0.45 ? "scale(0.86)" : "none";
    ring.current.style.opacity = hit ? String((1 - d) * 0.7) : "0";
    ring.current.style.transform = `translate(-50%, -50%) scale(${0.4 + d * 1.2})`;
  });

  return (
    <span ref={el} aria-hidden className="pointer-events-none absolute left-0 top-0 z-50 text-text-primary" style={{ opacity: 0 }}>
      <span ref={ring} className="absolute left-0 top-0 size-12 rounded-full border-2 border-violet-400" style={{ opacity: 0 }} />
      {/* 화살표 끝(아이콘 안 5,3)이 칸 가운데에 오게 */}
      <span ref={tip} className="absolute -left-2 -top-1 block origin-top-left transition-transform duration-100">
        <Icon name="cursor" size={24} className="size-10" />
      </span>
    </span>
  );
}

/* ── 실제 화면 조각(버튼 대신 span — 그림 속 칸은 누를 수 없어요) ── */
function PillMock({ children, on = true, soft, aim, down }: { children: ReactNode; on?: boolean; soft?: boolean; aim?: string; down?: boolean }) {
  return (
    <span
      data-aim={aim}
      className={`inline-flex h-(--control-pill) items-center justify-center rounded-pill px-7 text-title-sm font-semibold transition-[background-color,transform] duration-200 ease-[var(--ease-out-soft)] ${down ? "scale-[0.97]" : ""} ${
        soft ? "bg-bg-primary/80 text-text-primary" : on ? "bg-gradient-brand text-text-on-brand" : "bg-(--color-bg-disabled) text-(--color-text-on-disabled)"
      }`}
    >
      {children}
    </span>
  );
}

/** 사이트 헤더(실제 SiteHeader와 같은 배치 · 글자) — 화면이 내려가면 흐린 바탕 */
function SiteBar({ solid }: { solid: boolean }) {
  return (
    <div className={`absolute inset-x-0 top-0 z-10 flex h-(--header-h) items-center px-10 text-text-nav transition-colors duration-300 ${solid ? "bg-bg-header backdrop-blur-header" : ""}`}>
      <Logo className="h-(--logo-h) w-auto" />
      <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 gap-8 text-body-md font-medium">
        {nav.map((n) => (
          <span key={n.label}>{n.label}</span>
        ))}
      </span>
      <span className="ml-auto flex items-center gap-6 text-body-md font-medium">
        <span>{header.login.label}</span>
        <span>{header.cta.label}</span>
      </span>
    </div>
  );
}

/** 시작하기 한 화면(연보라 바탕 · 질문 · 내용) — scroll 0~1만큼 아래로 내려가요 */
function StartScreen({ title, scroll = 0, children }: { title: string[]; scroll?: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const b = box.current;
    if (b) b.scrollTop = scroll * (b.scrollHeight - b.clientHeight);
  });
  return (
    <div className="start-sky absolute inset-0">
      <SiteBar solid={scroll > 0.02} />
      <div ref={box} className="absolute inset-0 overflow-hidden">
        <div className="page-top flex flex-col items-center px-10 pb-16 text-center">
          {/* 그림 속 제목이라 h1이 아니에요(페이지 안에 놓이면 진짜 페이지 제목이 둘이 돼요) */}
          <p className="text-title-xl text-balance text-text-primary">
            {title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}

/* 1 파일 올리기 */
const UP = { click: 0.2, start: 0.23, end: 0.5, next: 0.76 };
function UploadScreen({ t }: { t: number }) {
  const picked = t >= UP.start;
  const prog = easeOut(seg(t, UP.start, UP.end));
  const done = t >= UP.end + 0.02;
  return (
    <StartScreen title={c.title}>
      <div className="mt-10 w-full max-w-measure-lg">
        {picked ? (
          <div className="start-in flex items-center gap-4 rounded-3xl bg-bg-primary/90 px-6 py-5 text-left">
            {done ? (
              <Icon name="checkCircle" size={24} className="start-pop size-9 shrink-0 text-icon-brand" />
            ) : (
              <span className="flex h-11 w-9 shrink-0 items-end justify-center rounded-sm bg-violet-500 pb-1.5 text-caption font-bold uppercase text-text-on-brand">csv</span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-label-md text-text-primary">{demo.file}</span>
              {done ? (
                <span className="block text-caption text-text-secondary">
                  {formatBytes(demo.size)} · {demo.rows.length}
                  {c.preview.rows} · {demo.headers.length}
                  {c.preview.cols}
                </span>
              ) : (
                <span className="mt-2 flex items-center gap-3">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-pill bg-grey-100">
                    <span className="block h-full rounded-pill bg-bg-brand" style={{ width: `${prog * 100}%` }} />
                  </span>
                  <span className="shrink-0 text-caption tabular-nums text-text-secondary">{Math.round(prog * 100)}%</span>
                </span>
              )}
            </span>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full text-icon-secondary">
              <Icon name="close" size={20} />
            </span>
          </div>
        ) : (
          <div className={`flex flex-col items-center justify-center gap-2 rounded-3xl px-6 py-12 text-center transition-colors duration-200 ${t > UP.click - 0.06 ? "bg-bg-primary" : "bg-bg-primary/90"}`}>
            <Icon name="folder" size={24} className="size-10 text-icon-brand" />
            <span className="mt-2 text-title-sm text-text-primary">{c.drop.title}</span>
            <span className="text-body-sm text-text-secondary">{c.drop.meta(limits.guestMb)}</span>
            <span
              data-aim="drop"
              className={`mt-3 inline-flex h-(--control-md) items-center rounded-pill bg-bg-brand-subtle px-4 text-body-sm font-semibold text-text-brand transition-transform duration-100 ${pressed(t, UP.click) ? "scale-95" : ""}`}
            >
              {c.drop.button}
            </span>
          </div>
        )}
      </div>
      <div className="mt-12 flex justify-center">
        <PillMock aim="next" on={done} down={pressed(t, UP.next)}>
          {c.next}
        </PillMock>
      </div>
    </StartScreen>
  );
}

/* 2 데이터 확인 — 단위가 섞인 '방문자' 열을 '숫자만 남기기'로 고쳐요 */
const RV = { fix: 0.26, scrollA: 0.46, scrollB: 0.62, next: 0.78 };
function ReviewScreen({ t }: { t: number }) {
  const fixed = t >= RV.fix + 0.01;
  const rows = demo.rows.map((r) => r.map((v, i) => (fixed && i === 1 ? num(v) : v)));
  const chip = (i: number) =>
    i === 0 ? <Chip tone="neutral">{c.check.types.label}</Chip> : i === 1 && !fixed ? <Chip tone="muted">{c.check.types.text}</Chip> : <Chip tone="brand">{c.check.types.number}</Chip>;
  return (
    <StartScreen title={c.review.title} scroll={easeIO(seg(t, RV.scrollA, RV.scrollB))}>
      <div className="mt-12 w-full max-w-card-lg">
        <div className="rounded-3xl bg-bg-primary/90 px-10 py-10 text-left">
          <div className="flex items-start justify-between gap-3">
            <p className="truncate text-title-sm text-text-primary">{demo.file}</p>
            {fixed ? (
              <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill bg-(--color-canvas) px-4 text-body-sm font-semibold text-text-secondary">
                <Icon name="undo" size={16} />
                {c.check.undo}
              </span>
            ) : (
              <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill bg-gradient-brand px-4 text-body-sm font-semibold text-text-on-brand">
                <Icon name="sparkle" size={16} />
                {c.check.fixAll}
              </span>
            )}
          </div>
          {fixed && <p className="mt-3 text-body-sm font-semibold text-text-brand">{c.check.fixed(c.check.units.fix)}</p>}
          {fixed ? (
            <p className="start-in mt-6 flex items-center gap-2.5 rounded-2xl bg-bg-success-subtle px-5 py-4 text-body-md font-semibold text-status-success">
              <Icon name="checkCircle" size={20} className="shrink-0" />
              {c.check.ok}
            </p>
          ) : (
            <div className="mt-6">
              <p className="text-body-sm font-semibold text-text-secondary">
                {c.check.found(1, false)} · {c.check.passable}
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-bg-warning-subtle px-5 py-4">
                <Icon name="alert" size={20} className="shrink-0 text-text-warning" />
                <span className="min-w-0 flex-1">
                  <span className="block text-body-md font-semibold text-text-primary">{c.check.units.title}</span>
                  <span className="mt-0.5 block whitespace-pre-line text-body-sm text-text-secondary">{c.check.units.detail([demo.headers[1]], demo.rows[0][1])}</span>
                </span>
                <span
                  data-aim="fix"
                  className={`inline-flex h-10 shrink-0 items-center rounded-pill bg-bg-primary px-4 text-body-sm font-semibold text-text-primary transition-transform duration-100 ${pressed(t, RV.fix) ? "scale-95" : ""}`}
                >
                  {c.check.units.fix}
                </span>
              </div>
            </div>
          )}
          <table className="mt-8 w-full text-left">
            <thead>
              <tr>
                {demo.headers.map((h, i) => (
                  <th key={h} className="pb-5 pr-12 align-bottom font-normal last:pr-0">
                    <span className="flex items-center gap-2">
                      <span className="text-body-md font-semibold text-text-primary">{h}</span>
                      {chip(i)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-t border-grey-100">
                  {r.map((v, ci) => (
                    <td key={ci} className="whitespace-nowrap py-5 pr-12 text-body-md tabular-nums text-text-primary last:pr-0">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-12 flex justify-center gap-2">
        <PillMock soft>{c.back}</PillMock>
        <PillMock aim="next" down={pressed(t, RV.next)}>
          {c.next}
        </PillMock>
      </div>
    </StartScreen>
  );
}

/* 3 차트 선택 — 카드 그림은 실제 차트 선택 카드와 같은 DataChart */
const PK = { pick: 0.28, scrollA: 0.44, scrollB: 0.58, go: 0.74 };
const PICKS = LIVE.slice(0, 6);
function Thumb({ t }: { t: ChartType }) {
  const s = samplePreview(t);
  return <DataChart kind={t} {...s} title="" bg="var(--color-bg-primary)" opts={{ ...DEFAULT_OPTS, ...kindDefaults(t), showTitle: false, values: false, axisSize: 26 }} crop />;
}
function PickScreen({ t }: { t: number }) {
  const on = t >= PK.pick + 0.01;
  return (
    <StartScreen title={c.pick.title} scroll={easeIO(seg(t, PK.scrollA, PK.scrollB))}>
      <div className="mt-12 grid w-full max-w-card-lg grid-cols-3 gap-4">
        {PICKS.map((it) => {
          const k = it.type as ChartType;
          const sel = on && k === "bar";
          return (
            <div
              key={k}
              data-aim={`card-${k}`}
              className={`relative flex flex-col rounded-3xl bg-bg-primary/90 p-3 text-left transition-[opacity,transform] duration-300 ease-[var(--ease-out-soft)] ${on && !sel ? "opacity-45" : ""} ${
                k === "bar" && pressed(t, PK.pick) ? "scale-[0.98]" : ""
              }`}
            >
              <span className="block overflow-hidden rounded-2xl bg-bg-primary px-2 py-2">
                <Thumb t={k} />
              </span>
              <span className="px-2 pb-1 pt-3 text-label-md text-text-primary">{it.name}</span>
              {sel && <Icon name="checkCircle" size={24} className="start-pop absolute right-5 top-5 size-8 text-icon-brand" />}
            </div>
          );
        })}
      </div>
      <div className="mt-12 flex justify-center gap-2">
        <PillMock soft>{c.back}</PillMock>
        <PillMock aim="go" on={on} down={pressed(t, PK.go)}>
          {c.pick.go}
        </PillMock>
      </div>
    </StartScreen>
  );
}

/* 4 · 5 편집 툴(실제 EditorTool과 같은 위 막대 · 왼쪽 차트 유형 · 가운데 차트 · 오른쪽 차트 설정) */
const LABELS = demo.rows.map((r) => r[0]);
const VALUES = demo.rows.map((r) => Number(num(r[1])));
const STATS = [
  { k: ed.stats.count, v: `${VALUES.length}개` },
  { k: ed.stats.avg, v: Math.round(VALUES.reduce((a, b) => a + b, 0) / VALUES.length).toLocaleString() },
  { k: ed.stats.max, v: Math.max(...VALUES).toLocaleString() },
];
const TABLE_ROWS = demo.rows.map((r) => r.map((v, i) => (i === 1 ? num(v) : v)));
const BTN = "inline-flex h-10 items-center gap-1.5 rounded-md px-4 text-body-sm font-semibold transition-transform duration-100";

function GroupMock({ title, open, children }: { title: string; open: boolean; children?: ReactNode }) {
  return (
    <div className="border-t border-(--color-canvas) first:border-t-0">
      <div className="flex items-center justify-between py-4">
        <span className="text-body-md font-bold text-text-primary">{title}</span>
        <Icon name="chevronDown" size={20} className={`text-icon-secondary ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <div className="flex flex-col gap-4 pb-6">{children}</div>}
    </div>
  );
}
function SwitchMock({ label, on, aim, down }: { label: string; on: boolean; aim?: string; down?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-body-md text-text-primary">{label}</span>
      <span data-aim={aim} className={`relative h-6 w-10 shrink-0 rounded-pill transition-[background-color,transform] duration-200 ${on ? "bg-bg-brand" : "bg-(--color-canvas-strong)"} ${down ? "scale-95" : ""}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-(--color-control-knob) transition-transform duration-200 ease-[var(--ease-out-soft)] ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
      </span>
    </div>
  );
}

type EdState = { typed: string; focus: boolean; color: number; grid: boolean; sheet: boolean; done: boolean; still?: boolean; down?: string };
function EditorScreen({ typed, focus, color, grid, sheet, done, still, down }: EdState) {
  const title = typed || demo.defaultTitle;
  return (
    <div className="absolute inset-0 flex flex-col bg-(--color-canvas) text-body-sm text-text-primary">
      <div className="relative z-30 grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 bg-bg-primary px-6">
        <div className="flex min-w-0 items-center gap-4">
          <Logo className="h-6 w-auto shrink-0" />
          <span className="h-5 w-px shrink-0 bg-(--color-canvas-strong)" />
          <span className="min-w-0 truncate text-title-sm font-bold">{demo.file}</span>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-md bg-(--color-canvas) p-1">
          {(["chart", "data"] as const).map((k) => (
            <span key={k} className={`flex h-9 items-center justify-center whitespace-nowrap rounded-sm px-5 text-body-sm font-semibold ${k === "chart" ? "bg-bg-primary text-text-primary" : "text-text-secondary"}`}>
              {ed.tabs[k]}
            </span>
          ))}
        </div>
        <div className="flex min-w-0 items-center justify-end gap-2">
          <span className={`${BTN} bg-(--color-canvas) text-text-primary`}>
            <Icon name="folder" size={16} className="text-icon-secondary" />
            {ed.save}
          </span>
          <span data-aim="download" className={`${BTN} bg-gradient-brand text-text-on-brand ${down === "download" ? "scale-95" : ""}`}>
            <Icon name="download" size={16} />
            {ed.download}
          </span>
        </div>
        {sheet && (
          <div className="menu-in absolute right-5 top-full z-20 mt-2 w-[22rem] rounded-xl border border-(--color-canvas-strong) bg-bg-primary p-6">
            <div className="grid grid-cols-2 gap-1 rounded-md bg-(--color-canvas) p-1">
              {ed.export.tabs.map((l, i) => (
                <span key={l} className={`flex h-9 items-center justify-center rounded-sm text-body-sm font-semibold ${i === 0 ? "bg-bg-primary text-text-primary" : "text-text-secondary"}`}>
                  {l}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-col gap-4">
              <div>
                <span className="text-body-sm text-text-secondary">{ed.export.fileName}</span>
                <span className="mt-1.5 flex h-11 items-center rounded-md bg-(--color-canvas) px-3.5 text-body-md text-text-tertiary">{title}</span>
              </div>
              <div>
                <span className="text-body-sm text-text-secondary">{ed.export.format}</span>
                <div className="mt-1.5 flex flex-col gap-1">
                  {(ed.export.formats as ("JPG" | "PNG" | "TIFF")[]).map((fm) => (
                    <span key={fm} data-aim={`fmt-${fm}`} className={`flex h-12 items-center justify-between rounded-md px-4 ${fm === "PNG" ? "bg-violet-50" : "bg-(--color-canvas)"}`}>
                      <span className={`text-body-md font-bold ${fm === "PNG" ? "text-text-brand" : "text-text-primary"}`}>{fm}</span>
                      <span className="text-body-sm text-text-secondary">{ed.export.formatNotes[fm]}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-body-sm text-text-secondary">{ed.export.dpi}</span>
                <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-md bg-(--color-canvas) p-1">
                  <span className="flex h-9 items-center justify-center rounded-sm bg-bg-primary text-body-sm font-semibold text-text-primary">300</span>
                  <span className="flex h-9 items-center justify-center gap-1.5 rounded-sm text-body-sm font-semibold text-text-secondary opacity-40">
                    <Icon name="lock" size={16} />
                    {limits.memberDpi}
                  </span>
                </div>
              </div>
              <span
                data-aim="submit"
                className={`mt-1 inline-flex h-12 items-center justify-center gap-1.5 rounded-md bg-gradient-brand text-body-md font-semibold text-text-on-brand transition-transform duration-100 ${down === "submit" ? "scale-[0.97]" : ""}`}
              >
                <Icon name="download" size={20} />
                {ed.export.submit}
              </span>
              <p className={`text-center text-body-sm text-text-brand ${done ? "start-in" : "invisible"}`}>
                {title}.png · {ed.export.done}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-[248px_minmax(0,1fr)_320px]">
        <div className="mt-px flex flex-col gap-6 overflow-hidden bg-bg-primary px-4 py-5">
          <div>
            <p className="px-2 text-body-sm font-semibold text-text-tertiary">{ed.datasets}</p>
            <div className="mt-2 flex flex-col gap-1">
              <span className="truncate rounded-md bg-violet-50 px-3 py-2.5 text-body-md font-semibold text-text-brand">{demo.file}</span>
              <span className="flex items-center gap-2.5 px-3 py-2.5 text-body-md text-text-secondary">
                <Icon name="plus" size={20} className="shrink-0" />
                {ed.newFile}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <p className="px-2 text-body-sm font-semibold text-text-tertiary">{ed.kinds}</p>
            {byFamily(LIVE).map((g) => (
              <div key={g.key}>
                <p className="px-2 text-caption text-text-tertiary">{g.name}</p>
                <div className="mt-1.5 flex flex-col gap-0.5">
                  {g.items.map((it) => {
                    const on = it.type === "bar";
                    return (
                      <span key={it.type} className={`flex items-center gap-3 rounded-md px-2.5 py-2 text-body-md ${on ? "bg-violet-50 font-bold text-text-brand" : "text-text-secondary"}`}>
                        <span className={`flex size-8 shrink-0 items-center justify-center rounded-sm ${on ? "bg-bg-primary text-icon-brand" : "bg-(--color-canvas) text-icon-secondary"}`}>
                          <ChartGlyph type={it.type as ChartType} size={20} />
                        </span>
                        <span className="min-w-0 truncate">{it.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 overflow-hidden p-6">
          <div className="shrink-0 overflow-hidden rounded-xl bg-bg-primary p-4">
            <div className="overflow-hidden rounded-lg">
              <DataChart
                kind="bar"
                labels={LABELS}
                values={VALUES}
                title={title}
                valueName={demo.headers[1]}
                bg="var(--color-bg-primary)"
                opts={{ ...DEFAULT_OPTS, ...kindDefaults("bar"), color, grid }}
                still={still}
              />
            </div>
          </div>
          <div className="grid shrink-0 grid-cols-3 gap-4">
            {STATS.map((s) => (
              <div key={s.k} className="flex flex-col justify-center rounded-xl bg-bg-primary px-6 py-5">
                <p className="text-body-sm text-text-secondary">{s.k}</p>
                <p className="mt-1.5 truncate text-title-lg font-bold tabular-nums">{s.v}</p>
              </div>
            ))}
          </div>
          <div className="min-h-0 overflow-hidden rounded-xl bg-bg-primary px-2">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-(--color-canvas-strong)">
                  {demo.headers.map((h, i) => (
                    <th key={h} className={`px-4 py-3 text-body-sm font-semibold ${i === 1 ? "text-text-brand" : "text-text-secondary"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TABLE_ROWS.map((r) => (
                  <tr key={r[0]} className="border-b border-(--color-canvas)">
                    {r.map((v, i) => (
                      <td key={i} className={`px-4 py-3 text-body-md tabular-nums ${i === 1 ? "font-semibold text-text-primary" : "text-text-secondary"}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-px flex flex-col overflow-hidden bg-bg-primary px-5 py-6">
          <p className="pb-2 text-title-sm font-bold">{ed.settings}</p>
          <GroupMock title={ed.groups.data} open={false} />
          <GroupMock title={ed.groups.title} open>
            <div>
              <span className="text-body-sm text-text-secondary">{ed.titleText}</span>
              <span
                data-aim="title"
                className={`mt-1.5 flex h-11 items-center rounded-md bg-(--color-canvas) px-3.5 text-body-md transition-shadow ${focus ? "ring-2 ring-violet-400" : ""} ${typed ? "text-text-primary" : "text-text-tertiary"}`}
              >
                {typed || demo.defaultTitle}
                {focus && <span className="ml-px inline-block h-5 w-px animate-pulse bg-violet-500" />}
              </span>
            </div>
            <SwitchMock label={ed.showTitle} on />
          </GroupMock>
          <GroupMock title={ed.groups.color} open>
            <div>
              <span className="text-body-sm text-text-secondary">{ed.color}</span>
              <div className="mt-2 grid grid-cols-9 gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
                  <span
                    key={k}
                    data-aim={`swatch-${k}`}
                    className={`flex aspect-square items-center justify-center rounded-full text-text-on-brand transition-transform duration-150 ${down === `swatch-${k}` ? "scale-90" : ""}`}
                    style={{ background: `var(--color-chart-${k})` }}
                  >
                    {color === k && <Icon name="checkCircle" size={16} />}
                  </span>
                ))}
                <span className="flex aspect-square items-center justify-center rounded-full bg-(--color-canvas) text-icon-secondary">
                  <Icon name="palette" size={16} />
                </span>
              </div>
            </div>
          </GroupMock>
          <GroupMock title={ed.groups.axis} open>
            <SwitchMock label={ed.grid} on={grid} aim="grid" down={down === "grid"} />
          </GroupMock>
        </div>
      </div>
    </div>
  );
}

const E4 = { focus: 0.16, typeA: 0.2, typeB: 0.44, color: 0.6, grid: 0.82 };
function EditScreen({ t }: { t: number }) {
  const n = Math.round(seg(t, E4.typeA, E4.typeB) * demo.typed.length);
  const down = pressed(t, E4.color) ? "swatch-2" : pressed(t, E4.grid) ? "grid" : undefined;
  return (
    <EditorScreen
      typed={demo.typed.slice(0, n)}
      focus={t >= E4.focus && t < E4.color - 0.06}
      color={t >= E4.color + 0.01 ? 2 : 1}
      grid={t >= E4.grid + 0.01}
      sheet={false}
      done={false}
      down={down}
    />
  );
}
const E5 = { open: 0.18, submit: 0.58 };
function ExportScreen({ t }: { t: number }) {
  const down = pressed(t, E5.open) ? "download" : pressed(t, E5.submit) ? "submit" : undefined;
  return <EditorScreen typed={demo.typed} focus={false} color={2} grid sheet={t >= E5.open + 0.01} done={t >= E5.submit + 0.02} still down={down} />;
}

const STEPS: { dur: number; path: Key[]; Screen: ComponentType<{ t: number }> }[] = [
  { dur: 5200, Screen: UploadScreen, path: [{ t: UP.click, aim: "drop", click: true }, { t: UP.end + 0.04, aim: "drop" }, { t: UP.next, aim: "next", click: true }] },
  { dur: 6000, Screen: ReviewScreen, path: [{ t: RV.fix, aim: "fix", click: true }, { t: RV.scrollB, aim: "fix" }, { t: RV.next, aim: "next", click: true }] },
  { dur: 5200, Screen: PickScreen, path: [{ t: PK.pick, aim: "card-bar", click: true }, { t: PK.scrollB, aim: "card-bar" }, { t: PK.go, aim: "go", click: true }] },
  {
    dur: 7200,
    Screen: EditScreen,
    path: [
      { t: E4.focus, aim: "title", click: true },
      { t: E4.typeB, aim: "title" },
      { t: E4.color, aim: "swatch-2", click: true },
      { t: E4.grid, aim: "grid", click: true },
    ],
  },
  { dur: 5600, Screen: ExportScreen, path: [{ t: E5.open, aim: "download", click: true }, { t: 0.4, aim: "fmt-PNG" }, { t: E5.submit, aim: "submit", click: true }] },
];

/**
 * fixed(12/11 홈 히어로): 화면 폭과 상관없이 가로 배치(화면 | 단계 목록)로 부모 칸을 채워요 — 히어로가 통째로 줄여 쓰는 고정 크기 칸용(inline과 함께).
 * inline(12/05 이용 안내 '이용 방법 알아보기'): 창 없이 페이지 안에 같은 화면을 그대로 놓아요.
 *  화면에 보일 때만 자동 재생, 닫기 버튼 · 바탕 잠금 · 초점 가두기 없음, 마지막 단계 '직접 해 보기'는 /start로 가요.
 */
export function StartTutorial({ onClose, inline = false, fixed = false }: { onClose?: () => void; inline?: boolean; fixed?: boolean }) {
  // 움직임 줄이기: 자동 재생 없이 마지막 장면만(페이지 안에 놓이면 서버에서도 그려져서 브라우저 값은 이 훅으로 읽어요)
  const still = usePrefersReducedMotion();
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [t, setT] = useState(0);
  const [inView, setInView] = useState(false);
  const tRef = useRef(t);
  const stepRef = useRef(0);
  const dialog = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const n = STEPS.length;
  // Analytics: the furthest step seen, sent when the dialog closes (X, Esc, 끝 button)
  const furthest = useRef(0);
  useEffect(() => {
    if (inline) return;
    const seen = furthest;
    return () => track("tutorial_close", { furthest_step: seen.current + 1, steps: n, completed: seen.current === n - 1 });
  }, [inline, n]);

  useEffect(() => {
    close.current = onClose;
  }, [onClose]);

  // 페이지 안: 화면에 들어와 있을 때만 재생(지나쳐 내려가면 멈췄다가 돌아오면 이어서)
  useEffect(() => {
    const el = dialog.current;
    if (!inline || !el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [inline]);
  const running = playing && (!inline || inView);

  /** 단계 바꾸기 — 재생 중이면 처음부터, 멈춰 있으면 마지막 장면을 보여 줘요 */
  const go = useCallback(
    (i: number, play = playing) => {
      const k = (i + n) % n;
      const v = still || !play ? 1 : 0;
      stepRef.current = k;
      furthest.current = Math.max(furthest.current, k);
      tRef.current = v;
      setStep(k);
      setT(v);
    },
    [n, playing, still],
  );
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  }, [go]);

  // 자동 재생: t 0 → 1(dur) → 잠깐 멈춤 → 다음 단계(마지막 다음은 처음으로)
  useEffect(() => {
    if (still || !running) return;
    const dur = STEPS[step].dur;
    const start = performance.now() - tRef.current * dur;
    let raf = 0;
    const tick = (now: number) => {
      const ms = now - start;
      const k = Math.min(1, ms / dur);
      tRef.current = k;
      setT(k);
      if (ms >= dur + HOLD) {
        goRef.current(stepRef.current + 1, true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [step, running, still]);

  const toggle = () => {
    if (!playing && tRef.current >= 1) {
      tRef.current = 0;
      setT(0);
    }
    setPlaying(!playing);
  };

  // 열릴 때: 바탕 스크롤 잠금 · '다음'에 초점 · Esc 닫기 · ←→ 단계 이동 · Tab은 창 안에서만 / 닫힐 때: 누른 버튼으로 초점 돌려놓기
  useEffect(() => {
    if (inline) return;
    const back = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    nextBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close.current?.();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        goRef.current(stepRef.current + (e.key === "ArrowRight" ? 1 : -1));
      } else if (e.key === "Tab" && dialog.current) {
        const list = [...dialog.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      back?.focus();
    };
  }, [inline]);

  const { Screen, path } = STEPS[step];
  const lastStep = step === n - 1;
  const shown = still ? 1 : t;

  const card = (
    // 창은 크기 변화 없이 나타나기만 해요 — 커지며 나타나면(menu-in) ScaleBox가 줄어든 크기로 재서 그림 판이 작아져요
    <div
      ref={dialog}
      {...(inline
        ? { role: "region", "aria-label": tu.title }
        : { role: "dialog", "aria-modal": true, "aria-labelledby": "tutorial-title", style: { animation: "editor-fade 0.2s ease both" } })}
      className={
        inline
          ? fixed
            ? "relative flex h-full w-full flex-row overflow-hidden rounded-2xl bg-bg-primary"
            : "relative flex w-full flex-col overflow-hidden rounded-2xl bg-bg-primary lg:flex-row"
          : "relative flex max-h-full w-full max-w-(--tutorial-w) flex-col overflow-y-auto rounded-2xl bg-bg-primary lg:flex-row lg:overflow-hidden"
      }
    >
        {/* 왼쪽: 브라우저 창 속 자동 재생 화면 */}
        <div className={`flex min-w-0 flex-1 items-center justify-center bg-(--color-canvas) ${fixed ? "p-6" : "p-4 lg:p-6"}`}>
          <div className={`w-full overflow-hidden rounded-xl bg-bg-primary shadow-[var(--shadow-card)] ${inline ? "" : "max-w-(--tutorial-screen-w)"}`}>
            <div className="flex h-10 items-center gap-3 border-b border-(--color-canvas) px-4">
              <span aria-hidden className="flex shrink-0 gap-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-2.5 rounded-full bg-(--color-canvas-strong)" />
                ))}
              </span>
              <span aria-hidden className="mx-auto flex h-6 min-w-0 max-w-measure-xs flex-1 items-center justify-center gap-1 rounded-sm bg-(--color-canvas) px-3 text-caption text-text-secondary">
                <Icon name="lock" size={16} className="shrink-0 text-icon-secondary" />
                <span className="truncate">{tu.url}</span>
              </span>
              <span aria-hidden className="flex shrink-0 gap-1">
                {STEPS.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-pill transition-[width,background-color] duration-300 ${i === step ? "w-4 bg-bg-brand" : "w-1.5 bg-(--color-canvas-strong)"}`} />
                ))}
              </span>
            </div>
            <div aria-hidden inert className="relative aspect-(--tutorial-ratio) overflow-hidden">
              <ScaleBox w={W} h={H} fit={1}>
                <div ref={canvas} key={step} className="tuto-canvas tool-in relative size-full overflow-hidden">
                  <Screen t={shown} />
                  <Cursor path={path} t={still ? -1 : t} root={canvas} />
                </div>
              </ScaleBox>
            </div>
          </div>
        </div>

        {/* 오른쪽: 순서 · 제목 · 방법 */}
        <div className={`flex shrink-0 flex-col ${fixed ? "w-(--tutorial-steps-w)" : "w-full lg:w-(--tutorial-steps-w)"}`}>
          {!inline && (
          <div className="flex items-center justify-between gap-3 px-6 pt-6 lg:px-8 lg:pt-8">
            <h2 id="tutorial-title" className="text-title-md font-bold text-text-primary">
              {tu.title}
            </h2>
            <button
              type="button"
              aria-label={tu.close}
              title={tu.close}
              onClick={onClose}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-icon-secondary transition-colors hover:bg-(--color-canvas) hover:text-icon-primary focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              <Icon name="close" size={20} />
            </button>
          </div>
          )}
          <ol className={`flex flex-1 flex-col gap-1 ${fixed ? "overflow-y-auto px-5 pt-5" : `px-3 lg:overflow-y-auto lg:px-5 ${inline ? "pt-3 lg:pt-5" : "mt-4"}`}`}>
            {tu.steps.map((s, i) => {
              const on = i === step;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => go(i)}
                    className={`flex w-full gap-4 rounded-xl px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-violet-400 ${on ? "bg-(--color-canvas)" : "hover:bg-(--color-canvas)"}`}
                  >
                    <span
                      className={`inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-pill px-2 text-caption font-semibold tabular-nums transition-colors ${
                        on ? "bg-bg-brand text-text-on-brand" : "bg-bg-brand-subtle text-text-brand"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5">
                      <span className={`block text-body-lg font-semibold ${on ? "text-text-primary" : "text-text-secondary"}`}>{s.title}</span>
                      {on && <span className="mt-1.5 block whitespace-pre-line text-body-md text-text-secondary">{s.desc}</span>}
                      {on && !still && (
                        <span aria-hidden className="mt-3 block h-1 overflow-hidden rounded-pill bg-(--color-canvas-strong)">
                          <span className="block h-full rounded-pill bg-bg-brand" style={{ width: `${t * 100}%` }} />
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className={`mt-4 flex items-center gap-3 border-t border-(--color-canvas) py-5 ${fixed ? "px-8" : "px-6 lg:px-8"}`}>
            {!still && (
              <button
                type="button"
                aria-label={playing ? tu.pause : tu.play}
                title={playing ? tu.pause : tu.play}
                onClick={toggle}
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--color-canvas) text-icon-primary transition-colors hover:bg-(--color-canvas-strong) focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <Icon name={playing ? "pause" : "play"} size={20} />
              </button>
            )}
            <span className="text-body-sm tabular-nums text-text-secondary">
              <span aria-hidden>
                {step + 1} / {n}
              </span>
              <span className="sr-only">{tu.stepOf(step + 1, n)}</span>
            </span>
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => go(step - 1)}
                className="h-11 rounded-md bg-(--color-canvas) px-4 text-body-md font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {tu.prev}
              </button>
              {inline && lastStep ? (
                <Link
                  href="/start"
                  className="inline-flex h-11 items-center rounded-md bg-gradient-brand px-5 text-body-md font-semibold text-text-on-brand hover:bg-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                >
                  {tu.done}
                </Link>
              ) : (
                <button
                  ref={nextBtn}
                  type="button"
                  onClick={() => (lastStep ? onClose?.() : go(step + 1))}
                  className="h-11 rounded-md bg-gradient-brand px-5 text-body-md font-semibold text-text-on-brand hover:bg-right focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
                >
                  {lastStep ? tu.done : tu.next}
                </button>
              )}
            </div>
          </div>
        </div>
    </div>
  );

  // 페이지 안: 이용 안내 비교 표와 같은 틀(연회색 판 위 흰 카드)
  if (inline && fixed) return card; // 히어로: 바깥 틀(유리 테)은 Hero가 그려요
  if (inline) return <div className="rounded-3xl bg-(--color-canvas) p-2">{card}</div>;
  return (
    <div className="fixed inset-0 z-(--z-editor) flex items-center justify-center p-4 md:p-6">
      <button type="button" tabIndex={-1} aria-label={tu.close} onClick={onClose} className="absolute inset-0 bg-bg-inverse/40" style={{ animation: "editor-fade 0.2s ease both" }} />
      {card}
    </div>
  );
}
