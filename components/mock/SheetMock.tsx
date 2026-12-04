import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";

/**
 * SheetMock — 데이터 형식 안내의 스프레드시트 그림(열 문자 A·B·C + 행 번호 + 칸).
 * 칸 tone: head(첫 줄 항목 이름, 연보라) · warn(고칠 칸, 회색 + 지운 줄 — 메모 207·208) · good(고친 칸, 연초록) · blank(빈 줄)
 * span: 합친 칸(열 몇 개를 덮는지)
 */
export type Cell = string | { v: string; tone?: "head" | "warn" | "good" | "blank"; span?: number };

const TONE = {
  head: "bg-bg-brand-subtle text-(--color-text-on-brand-subtle) font-semibold",
  warn: "bg-bg-secondary text-text-secondary line-through decoration-grey-400", // 메모 207·208: 주황 대신 회색(+ 지운 줄) · 238·239: '수정 전' 칩 바탕과 같은 옅은 회색
  good: "bg-bg-success-subtle text-status-success",
  blank: "bg-bg-primary",
} as const;

export function SheetMock({ cols, rows, headRow = true, className = "" }: { cols: number; rows: Cell[][]; headRow?: boolean; className?: string }) {
  const letters = Array.from({ length: cols }, (_, i) => String.fromCharCode(65 + i));
  const grid = { gridTemplateColumns: `var(--control-md) repeat(${cols}, minmax(0, 1fr))` };
  return (
    <div className={`w-full overflow-hidden rounded-md border border-border-default bg-bg-primary text-caption ${className}`}>
      <div className="grid border-b border-border-default bg-bg-secondary text-text-tertiary" style={grid}>
        <span className="h-6 border-r border-border-default" />
        {letters.map((l) => (
          <span key={l} className="flex h-6 items-center justify-center border-r border-border-default last:border-r-0">
            {l}
          </span>
        ))}
      </div>
      {rows.map((r, ri) => (
        <div key={ri} className="grid border-b border-border-default last:border-b-0" style={grid}>
          <span className="flex h-8 items-center justify-center border-r border-border-default bg-bg-secondary tabular-nums text-text-tertiary">{ri + 1}</span>
          {r.map((c, ci) => {
            const cell = typeof c === "string" ? { v: c } : c;
            const tone = cell.tone ?? (headRow && ri === 0 ? "head" : undefined);
            return (
              <span
                key={ci}
                className={`flex h-8 min-w-0 items-center border-r border-border-default px-3 last:border-r-0 ${tone ? TONE[tone] : "text-text-primary"} ${cell.span ? "justify-center" : ""}`}
                style={cell.span ? { gridColumn: `span ${cell.span}` } : undefined}
              >
                <span className="truncate tabular-nums">{cell.v}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** 고치기 전 → 고친 뒤를 위아래로 나란히 */
export function SheetCompare({ before, after, cols }: { before: Cell[][]; after: Cell[][]; cols: number }) {
  return (
    <div className="flex w-full max-w-measure-md flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Chip tone="muted" className="self-start">
          <Icon name="close" size={16} />
          수정 전
        </Chip>
        <SheetMock cols={cols} rows={before} headRow={false} />
      </div>
      <div className="flex flex-col gap-2">
        <Chip tone="success" className="self-start">
          <Icon name="checkCircle" size={16} />
          수정 후
        </Chip>
        <SheetMock cols={cols} rows={after} />
      </div>
    </div>
  );
}

/** 첫 줄 = 항목 이름 그림 */
export function SheetHeaderMock() {
  return (
    <div className="flex w-full max-w-measure-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {/* 메모 237: 칩 글자 살짝 크게(12 → 14) */}
        <Chip tone="brand" size="md">1행 · 열 이름</Chip>
        <Chip tone="muted" size="md">2행부터 · 데이터</Chip>
      </div>
      <SheetMock
        cols={3}
        rows={[
          ["월", "방문자(명)", "신규(명)"],
          ["1월", "1180", "320"],
          ["2월", "1860", "410"],
          ["3월", "1490", "352"],
          ["4월", "2310", "506"],
          ["5월", "2140", "488"],
          ["6월", "2890", "615"],
        ]}
      />
    </div>
  );
}

/** 칸 하나에 값 하나 */
export function SheetCellMock() {
  return (
    <SheetCompare
      cols={2}
      before={[
        [{ v: "학년", tone: "head" }, { v: "만족도", tone: "head" }],
        ["1학년", { v: "4.2점", tone: "warn" }],
        ["2학년", { v: "약 3.9", tone: "warn" }],
        ["3학년", "4.5"],
      ]}
      after={[
        ["학년", { v: "만족도(점)", tone: "head" }],
        ["1학년", { v: "4.2", tone: "good" }],
        ["2학년", { v: "3.9", tone: "good" }],
        ["3학년", "4.5"],
      ]}
    />
  );
}

/** 합친 칸·빈 줄 없이 */
export function SheetMergeMock() {
  return (
    <SheetCompare
      cols={3}
      before={[
        [{ v: "2026 만족도 조사", tone: "warn", span: 3 }],
        [{ v: "학년", tone: "head" }, { v: "만족도(점)", tone: "head" }, { v: "응답(명)", tone: "head" }],
        ["1학년", "4.2", "212"],
        [{ v: "", tone: "warn" }, { v: "", tone: "warn" }, { v: "", tone: "warn" }],
        ["2학년", "3.9", "245"],
      ]}
      after={[
        ["학년", "만족도(점)", "응답(명)"],
        ["1학년", "4.2", "212"],
        ["2학년", "3.9", "245"],
        ["3학년", "4.5", "237"],
      ]}
    />
  );
}

/** 차트마다 필요한 열 */
const NEEDS = [
  { icon: "chartBar", name: "막대 차트", cols: [["텍스트", "항목"], ["숫자", "값"]] },
  { icon: "chartLine", name: "선 차트", cols: [["텍스트", "순서가 있는 항목(월·주차)"], ["숫자", "값"]] },
  { icon: "chartPie", name: "원형 차트", cols: [["텍스트", "항목"], ["숫자", "0보다 큰 값"]] },
] as const;
export function ChartNeedsMock() {
  return (
    <div className="flex w-full max-w-measure-md flex-col gap-3">
      {NEEDS.map((n) => (
        // 12/05 반응형 QA: 휴대폰 폭(390)에서 긴 칩('순서가 있는 항목(월·주차)')이 카드를 화면 밖으로 밀었어요 → 640 미만에서만 칩 줄을 아래로
        <div key={n.name} className="flex items-center gap-4 rounded-xl border border-border-default bg-bg-primary p-4 max-sm:flex-wrap">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-brand-subtle text-icon-brand">
            <Icon name={n.icon} size={20} />
          </span>
          <span className="w-20 shrink-0 text-label-md text-text-primary">{n.name}</span>
          <span className="flex min-w-0 flex-wrap gap-1.5 max-sm:basis-full">
            {n.cols.map(([type, what]) => (
              <Chip key={what} tone={type === "숫자" ? "brand" : "neutral"}>
                {what} · {type}
              </Chip>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}
