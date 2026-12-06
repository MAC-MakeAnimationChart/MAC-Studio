"use client";

import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { isNumberCell, type Table } from "@/lib/readTable";
import { startPage } from "@/content/pages";

/**
 * DataGrid — 편집 툴 '데이터셋' 탭: 올린 표를 그 자리에서 고치는 표(팀 서비스 데이터셋 탭과 같은 동작).
 *  - 행 번호: 범위 선택 = 클릭하면 시작 행, Shift+클릭하면 마지막 행 / 개별 선택 = 클릭할 때마다 넣고 빼기
 *  - 칸·열 이름은 바로 고칠 수 있고, 고치면 차트에 바로 반영돼요(열 종류는 다시 판정)
 *  - 열 추가 · 행 추가 · 행 삭제
 * 겉모습은 토스페이먼츠 표(메모 178): 여백 넉넉히 · 작은 회색 머리줄 · 옅은 구분선, 칸은 테두리 없이 회색 면에서만 눌린 티.
 * 5MB 표도 느려지지 않게 처음 200행만 그려요. 메모 259: 제목 아래 사용법 문장은 빼고, 행 번호 버튼의 title로만 알려요.
 */
const c = startPage.editor.grid2;
const SHOW = 200;
export const colLetter = (i: number) => {
  let s = "";
  let n = i + 1;
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

export function DataGrid({
  data,
  onChange,
  inChart,
  mode,
  onRowClick,
  labelCol,
  valueCols,
  summary,
}: {
  data: Table;
  onChange: (names: string[], rows: string[][]) => void;
  inChart: (r: number) => boolean;
  mode: "range" | "pick";
  onRowClick: (r: number, shift: boolean) => void;
  labelCol: number;
  valueCols: number[];
  summary: string;
}) {
  const names = data.cols.map((col) => col.name);
  const setCell = (r: number, ci: number, v: string) => onChange(names, data.rows.map((row, ri) => (ri === r ? row.map((x, i) => (i === ci ? v : x)) : row)));
  const setName = (ci: number, v: string) => onChange(names.map((n, i) => (i === ci ? v : n)), data.rows);
  const addCol = () => onChange([...names, `${c.newCol} ${names.length + 1}`], data.rows.map((r) => [...r, ""]));
  const addRow = () => onChange(names, [...data.rows, names.map(() => "")]);
  const delRow = (r: number) => onChange(names, data.rows.filter((_, i) => i !== r));
  const cell = "h-11 w-full min-w-20 rounded-sm bg-transparent px-3 text-body-md tabular-nums text-text-primary outline-none transition-colors hover:bg-(--color-canvas) focus-visible:bg-(--color-canvas) focus-visible:ring-2 focus-visible:ring-violet-400";

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-bg-primary">
      <div className="flex flex-wrap items-start justify-between gap-4 px-6 pb-4 pt-6">
        <div className="min-w-0">
          <p className="text-title-sm font-bold text-text-primary">
            {c.area} · <span className="text-text-brand">{summary}</span>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={addCol} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-(--color-canvas) px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong)">
            <Icon name="plus" size={16} />
            {c.addCol}
          </button>
          <button type="button" onClick={addRow} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-(--color-canvas) px-4 text-body-sm font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong)">
            <Icon name="plus" size={16} />
            {c.addRow}
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-2 pb-4">
        <table className="w-max min-w-full border-separate border-spacing-0 text-left">
          <thead className="sticky top-0 z-10 bg-bg-primary">
            <tr>
              <th className="w-12 border-b border-(--color-canvas-strong) bg-bg-primary" />
              {data.cols.map((col, ci) => {
                const role = ci === labelCol ? "label" : valueCols.includes(ci) ? "value" : "";
                return (
                  <th key={ci} className="border-b border-(--color-canvas-strong) bg-bg-primary px-1 pb-2 pt-1 align-bottom font-normal">
                    <span className="flex items-center gap-1.5 px-3 pb-1 text-caption text-text-tertiary">
                      {colLetter(ci)}
                      {role && <Chip tone={role === "label" ? "neutral" : "brand"}>{role === "label" ? c.labelCol : c.valueCol}</Chip>}
                      {!role && <span className="text-text-tertiary">{col.type === "number" ? c.number : c.text}</span>}
                    </span>
                    <input
                      aria-label={`${colLetter(ci)}${c.colUnit} 이름 편집`}
                      value={col.name}
                      onChange={(e) => setName(ci, e.target.value)}
                      className={`${cell} font-semibold ${role === "value" ? "text-text-brand" : ""}`}
                    />
                  </th>
                );
              })}
              <th className="w-10 border-b border-(--color-canvas-strong) bg-bg-primary" />
            </tr>
          </thead>
          <tbody>
            {data.rows.slice(0, SHOW).map((row, r) => {
              const on = inChart(r);
              return (
                <tr key={r} className="group">
                  <td className="border-b border-(--color-canvas) px-1 py-1">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={(e) => onRowClick(r, e.shiftKey)}
                      title={mode === "range" ? c.rowTip(r + 1) : `${r + 1}행`}
                      className={`flex h-9 w-10 items-center justify-center rounded-sm text-body-sm font-semibold tabular-nums transition-colors ${
                        on ? "bg-violet-50 text-text-brand" : "text-text-tertiary hover:bg-(--color-canvas) hover:text-text-primary"
                      }`}
                    >
                      {r + 1}
                    </button>
                  </td>
                  {row.map((v, ci) => (
                    <td key={ci} className={`border-b border-(--color-canvas) px-1 py-1 ${on ? "" : "opacity-50"}`}>
                      <input
                        aria-label={`${r + 1}행, ${names[ci]}`}
                        aria-invalid={data.cols[ci]?.type === "number" && !isNumberCell(v) ? true : undefined}
                        value={v}
                        onChange={(e) => setCell(r, ci, e.target.value)}
                        className={`${cell} ${data.cols[ci]?.type === "number" && !isNumberCell(v) ? "!text-status-error ring-2 ring-status-error" : ""}`}
                      />
                    </td>
                  ))}
                  <td className="border-b border-(--color-canvas) px-1 py-1">
                    <button
                      type="button"
                      onClick={() => delRow(r)}
                      aria-label={`${r + 1}행 삭제`}
                      title={c.delRow}
                      className="flex size-9 items-center justify-center rounded-sm text-icon-secondary opacity-0 transition-opacity hover:bg-(--color-canvas) hover:text-status-error focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data.rows.length > SHOW && (
          <p className="px-4 pt-4 text-body-sm text-text-secondary">
            {c.more(data.rows.length)}
          </p>
        )}
      </div>
    </div>
  );
}
