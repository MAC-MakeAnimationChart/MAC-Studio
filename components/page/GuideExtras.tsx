"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { Dropdown } from "@/components/ui/Dropdown";
import { ChartGlyph } from "@/components/ui/ChartGlyph";
import { LIVE, type ChartType } from "@/lib/chartCatalog";
import { guidePage as c } from "@/content/pages";

/**
 * 데이터 형식 안내 보강(12/01, 팀 서비스 데이터 형식 안내와 같은 내용 · 겉모습은 토스 문법).
 *  - ProblemCases: 자주 생기는 문제 다섯 가지 — 회색 판 위 흰 표 두 장(곤란해요 → 이렇게 고쳐요) + 고치는 법
 *  - ChartNeeds: 차트마다 필요한 표(토스페이먼츠 표: 넉넉한 여백 · 옅은 구분선)
 *  - AiPrompt: 만들 차트를 고르면 프롬프트가 바뀌고, 복사 버튼
 */
/** 메모 268: 표 높이를 모두 같게 — 가장 긴 표(4줄)에 맞춰 빈 줄을 채워요(보이지 않음) */
const MAX_ROWS = Math.max(...c.problems.flatMap((p) => [p.bad.length, p.good.length]));
function MiniTable({ rows, tone }: { rows: string[][]; tone: "bad" | "good" }) {
  const pad = Array.from({ length: MAX_ROWS - rows.length }, () => rows[0].map(() => "\u00a0"));
  return (
    <div className="min-w-0 flex-1 rounded-2xl bg-bg-primary p-4">
      <Chip tone={tone === "bad" ? "muted" : "brand"}>{tone === "bad" ? c.bad : c.good}</Chip>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-body-sm tabular-nums">
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className={i === 0 ? "" : "border-t border-(--color-canvas)"}>
                {r.map((v, j) => (
                  <td key={j} className={`whitespace-nowrap py-2 pr-4 last:pr-0 ${i === 0 && tone === "good" ? "font-semibold text-text-primary" : "text-text-secondary"}`}>
                    {v || <span className="text-text-tertiary">{c.blankCell}</span>}
                  </td>
                ))}
              </tr>
            ))}
            {pad.map((r, i) => (
              <tr key={`pad-${i}`} aria-hidden className="border-t border-transparent">
                {r.map((v, j) => (
                  <td key={j} className="py-2 pr-4 last:pr-0">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProblemCases() {
  return (
    <Reveal>
      <ul className="mt-10 grid gap-4 lg:grid-cols-2">
        {c.problems.map((p, k) => (
          <li key={p.key} style={{ "--i": k } as React.CSSProperties} className="rv-child flex flex-col rounded-3xl bg-(--color-canvas) p-5 md:p-6">
            <p className="text-title-sm text-text-primary">{p.title}</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
              <MiniTable rows={p.bad} tone="bad" />
              <span aria-hidden className="flex items-center justify-center text-icon-secondary sm:px-1">
                {/* 메모 269: 화살표 대신 '>' 모양(chevron) — 위아래로 쌓이면 아래 방향 */}
                <Icon name="chevronDown" size={20} className="sm:-rotate-90" />
              </span>
              <MiniTable rows={p.good} tone="good" />
            </div>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export function ChartNeeds() {
  return (
    <Reveal>
      <div className="mt-10 overflow-x-auto rounded-3xl bg-(--color-canvas) p-2">
        <table className="w-full min-w-(--container-card-lg) rounded-2xl bg-bg-primary text-left">
          <thead>
            <tr className="border-b border-(--color-canvas-strong)">
              {c.needsHead.map((h) => (
                <th key={h} className="px-6 pb-3 pt-5 text-body-sm font-semibold text-text-tertiary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {LIVE.map((it) => (
              <tr key={it.id} className="border-b border-(--color-canvas) last:border-b-0">
                <td className="whitespace-nowrap px-6 py-5 align-top">
                  <span className="flex items-center gap-3 text-body-md font-semibold text-text-primary">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-violet-50 text-icon-brand">
                      <ChartGlyph type={it.type as ChartType} size={20} />
                    </span>
                    {it.name}
                  </span>
                </td>
                <td className="whitespace-pre-line px-6 py-5 align-top text-body-md text-text-secondary">{it.shape}</td>
                <td className="px-6 py-5 align-top text-body-md text-text-secondary">{it.fits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

export function AiPrompt() {
  const [chart, setChart] = useState("");
  const [note, setNote] = useState("");
  const text = useMemo(() => [...c.ai.base, ...(chart ? ["", c.ai.byChart[chart]] : []), ...c.ai.tail].join("\n"), [chart]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNote(c.ai.copied);
    } catch {
      setNote(c.ai.copyFail);
    }
  };
  return (
    <div className="mt-10 grid items-center gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <div>
        <ol className="flex flex-col gap-4">
          {c.ai.steps.map((s, i) => (
            <li key={s} className="flex gap-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-violet-50 text-body-sm font-bold tabular-nums text-text-brand">{i + 1}</span>
              <span className="whitespace-pre-line pt-1 text-body-md text-text-primary">{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <span className="text-body-sm text-text-secondary">{c.ai.chartLabel}</span>
          <div className="mt-1.5">
            <Dropdown placement="down" label={c.ai.chartLabel} value={chart} onChange={(v) => { setChart(v); setNote(""); }} options={[{ value: "", label: c.ai.unknown }, ...LIVE.map((it) => ({ value: it.type as string, label: it.name }))]} />
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-col rounded-3xl bg-(--color-canvas) p-2">
        <pre className="max-h-(--container-card-md) min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-keep rounded-2xl bg-bg-primary p-6 font-sans text-body-sm text-text-primary">{text}</pre>
        <div className="flex items-center justify-between gap-3 px-3 pb-2 pt-3">
          {/* 메모 278: 복사 완료 문구는 화면에서 빼고(화면 읽기용만), 복사 실패만 보여요 */}
          <p role="status" className={note === c.ai.copyFail ? "whitespace-pre-line text-body-sm font-semibold text-status-error" : "sr-only"}>
            {note}
          </p>
          {/* 메모 310: 복사 버튼은 오른쪽 끝(상태 문구가 숨어 있을 때도) */}
          <button type="button" onClick={copy} className="ml-auto inline-flex h-11 shrink-0 items-center rounded-md bg-gradient-brand px-5 text-body-md font-semibold text-text-on-brand hover:bg-right">
            {c.ai.copy}
          </button>
        </div>
      </div>
    </div>
  );
}
