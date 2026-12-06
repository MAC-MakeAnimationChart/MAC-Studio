/**
 * dataCheck — 시작하기 2단계 '데이터 확인'의 표 모양 점검과 고치기(팀 서비스 MAC Studio 데이터 확인 단계와 같은 규칙).
 *  error(빨강) = 수정해야 다음으로 / warn(주황) = 추천 수정 / info(보라) = 알려 주기만.
 *  수정 중 auto = '추천 수정 모두 적용'에 들어가요(행과 열 바꾸기 · 행 삭제처럼 표 뜻이 바뀌는 건 직접 눌러야 해요).
 * 모두 브라우저 안에서만 계산해요.
 */
import { inferCols, isMissing, type Table } from "./readTable";
import { dateColumns } from "./table-dates";
import { startPage } from "@/content/pages";

const c = startPage.check;
export type Raw = { name: string; size: number; headers: string[]; rows: string[][]; encoding?: "utf-8" | "cp949" };
export type Level = "error" | "warn" | "info";
export type Issue = { id: string; level: Level; title: string; detail: string; fix?: { label: string; auto: boolean; apply: (d: Raw) => Raw }; alt?: { label: string; apply: (d: Raw) => Raw }; link?: { label: string; href: string } };

const filled = (v?: string) => (v ?? "").trim() !== "";
/** 값이 있는 칸 = 비어 있지도 않고 '-' · 'N/A' 같은 빈 값 표시도 아닌 칸 */
const real = (v?: string) => filled(v) && !isMissing(v ?? "");
const isNum = (v: string) => v.trim() !== "" && !Number.isNaN(Number(v.replace(/,/g, "")));
const UNIT = /^\s*([(\-+−]?)\s*[$₩€£¥]?\s*([\d,]+(?:\.\d+)?)\s*(%|퍼센트|원|달러|명|건|개|배|회|점|km|kg|cm|m|㎡)?\s*\)?\s*$/;
/** '1,200명' → '1200', '(30)' → '-30' */
function stripUnit(v: string) {
  const m = UNIT.exec(v);
  if (!m) return null;
  const neg = m[1] === "-" || m[1] === "−" || (m[1] === "(" && v.trim().endsWith(")"));
  const n = m[2].replace(/,/g, "");
  return Number.isNaN(Number(n)) ? null : `${neg ? "-" : ""}${n}`;
}
const YEAR = /^(19|20)\d{2}\s*(년|\.|-|\/)?\s*\d{0,2}\s*(월)?$/;

/** 숫자 열(첫 열 = 항목 이름 자리는 빼고) */
export function numericCols(d: Raw) {
  const out: number[] = [];
  for (let i = 1; i < d.headers.length; i++) {
    const vals = d.rows.map((r) => r[i] ?? "").filter(real);
    if (vals.length > 0 && vals.every(isNum)) out.push(i);
  }
  return out;
}

/** 2차원 배열 → Raw(가장 긴 줄에 맞춰 칸 채우기) */
export function toRaw(name: string, size: number, grid: string[][], encoding?: Raw["encoding"]): Raw {
  const width = grid.reduce((m, r) => Math.max(m, r.length), 0); // 큰 파일에서 인자 수 한도를 넘지 않게(QA D-04)
  const pad = (r: string[]) => Array.from({ length: width }, (_, i) => (r[i] ?? "").trim());
  return { name, size, headers: pad(grid[0] ?? []), rows: grid.slice(1).map(pad), encoding };
}

export function rawToTable(d: Raw): Table {
  const cols = inferCols(d.headers, d.rows);
  // 숫자 열의 빈 값 표시('-', 'N/A')는 빈 칸으로 넘겨 차트가 0으로 읽지 않게 해요
  const rows = d.rows.map((r) => r.map((v, i) => (cols[i]?.type === "number" && isMissing(v) ? "" : v)));
  return { name: d.name, size: d.size, cols, rows, total: rows.length };
}

const renameDup = (d: Raw): Raw => {
  const seen = new Map<string, number>();
  return {
    ...d,
    headers: d.headers.map((h, i) => {
      let name = h.trim() || `열${i + 1}`;
      const k = (seen.get(name) ?? 0) + 1;
      seen.set(name, k);
      if (k > 1) name = `${name} (${k})`;
      return name;
    }),
  };
};
const dropEmptyCols = (d: Raw): Raw => {
  const keep = d.headers.map((h, i) => filled(h) || d.rows.some((r) => filled(r[i])));
  const pick = (r: string[]) => r.filter((_, i) => keep[i]);
  return { ...d, headers: pick(d.headers), rows: d.rows.map(pick) };
};
const transpose = (d: Raw): Raw => {
  const all = [d.headers, ...d.rows];
  const width = all.reduce((m, r) => Math.max(m, r.length), 0);
  const t = Array.from({ length: width }, (_, i) => all.map((r) => r[i] ?? ""));
  return { ...d, headers: t[0], rows: t.slice(1) };
};
const addIndex = (d: Raw): Raw => ({ ...d, headers: [c.noNumeric.col, ...d.headers], rows: d.rows.map((r, i) => [String(i + 1), ...r]) });

/** 연도·월이 열 이름으로 가로 나열된 표인지(연도 열 3개 이상, 열의 70% 이상) — 데이터 확인의 'wide'와 같은 기준 */
export const isWideYears = (d: Raw) => {
  const years = d.headers.slice(1).filter((h) => YEAR.test(h.trim())).length;
  return years >= 3 && years >= (d.headers.length - 1) * 0.7;
};
export const transposeRaw = transpose;

export function checkData(d: Raw): Issue[] {
  const out: Issue[] = [];
  const w = d.headers.length;
  const nums = numericCols(d);
  if (d.encoding === "cp949") out.push({ id: "encoding", level: "info", title: c.encoding.title, detail: c.encoding.detail });
  if (d.rows.length === 0) {
    out.push({ id: "no-rows", level: "error", title: c.noRows.title, detail: c.noRows.detail });
    return out;
  }
  // 맨 위 제목 줄: 열 이름이 절반 넘게 비어 있고, 아래 10줄 안에 거의 꽉 찬 줄이 있으면
  if (w >= 2 && d.headers.filter(filled).length <= Math.ceil(w / 2)) {
    const k = d.rows.findIndex((r) => r.filter(filled).length >= Math.max(2, Math.ceil(w * 0.8)));
    if (k >= 0 && k < 10)
      out.push({
        id: "title-rows",
        level: "warn",
        title: c.titleRows.title(k + 1),
        detail: c.titleRows.detail(k + 1),
        fix: { label: c.titleRows.fix(k + 1), auto: true, apply: (x) => ({ ...x, headers: x.rows[k].map((v) => v.trim()), rows: x.rows.slice(k + 1) }) },
      });
  }
  const hs = d.headers.map((h) => h.trim());
  const empty = hs.filter((h) => h === "").length;
  const dup = hs.filter((h, i) => h !== "" && hs.indexOf(h) !== i).length;
  if (empty + dup > 0) out.push({ id: "headers", level: "warn", title: c.headers.title, detail: c.headers.detail(empty, dup), fix: { label: c.headers.fix, auto: true, apply: renameDup } });
  const emptyCols = d.headers.filter((h, i) => !filled(h) && !d.rows.some((r) => filled(r[i]))).length;
  if (emptyCols > 0) out.push({ id: "empty-cols", level: "warn", title: c.emptyCols.title(emptyCols), detail: c.emptyCols.detail, fix: { label: c.emptyCols.fix, auto: true, apply: dropEmptyCols } });
  // 단위·기호가 섞인 숫자 열(70% 이상이 숫자나 '숫자+단위')
  const unitCols: number[] = [];
  let sample = "";
  for (let i = 1; i < w; i++) {
    const vals = d.rows.map((r) => r[i] ?? "").filter(filled);
    if (!vals.length) continue;
    const plain = vals.filter(isNum).length;
    const withUnit = vals.filter((v) => !isNum(v) && stripUnit(v) !== null);
    if (withUnit.length > 0 && (plain + withUnit.length) / vals.length >= 0.7) {
      unitCols.push(i);
      sample ||= withUnit[0];
    }
  }
  if (unitCols.length > 0)
    out.push({
      id: "units",
      level: "warn",
      title: c.units.title,
      detail: c.units.detail(unitCols.slice(0, 3).map((i) => d.headers[i] || `열${i + 1}`), sample),
      fix: { label: c.units.fix, auto: true, apply: (x) => ({ ...x, rows: x.rows.map((r) => r.map((v, i) => (unitCols.includes(i) && !isNum(v) ? (stripUnit(v) ?? v) : v))) }) },
    });
  // 연도가 가로로
  if (isWideYears(d)) out.push({ id: "wide", level: "info", title: c.wide.title, detail: c.wide.detail, fix: { label: c.wide.fix, auto: false, apply: transpose } });
  // 12/04 일정표(작업 · 시작 · 종료)는 숫자 열이 없어도 간트 차트로 그릴 수 있어요(팀 서비스와 같은 규칙 · 문구)
  if (nums.length === 0 && dateColumns(d.rows, w).length >= 2) {
    out.push({ id: "dates-only", level: "info", title: c.datesOnly.title, detail: c.datesOnly.detail });
  } else if (nums.length === 0) {
    const firstIsNum = d.rows.every((r) => isNum(r[0] ?? ""));
    out.push({
      id: "no-numeric",
      level: "error",
      title: firstIsNum ? c.noNumeric.title : c.noNumeric.titleOther,
      detail: firstIsNum ? c.noNumeric.numberFirst : c.noNumeric.other,
      fix: firstIsNum ? { label: c.noNumeric.fix, auto: false, apply: addIndex } : undefined,
      link: firstIsNum ? undefined : c.noNumeric.link,
    });
  } else {
    // 빈 값 표시('-', 'N/A')가 있으면 먼저 빈 칸으로 바꿔 주는 고치기를 보여 줘요(QA D-02)
    const marks = d.rows.reduce((n, r) => n + nums.filter((i) => filled(r[i]) && isMissing(r[i])).length, 0);
    if (marks > 0)
      out.push({
        id: "missing-marks",
        level: "warn",
        title: c.missingMarks.title(marks),
        detail: c.missingMarks.detail,
        fix: { label: c.missingMarks.fix, auto: true, apply: (x) => ({ ...x, rows: x.rows.map((r) => r.map((v, i) => (nums.includes(i) && isMissing(v) ? "" : v))) }) },
        // QA ⑤: 공공 통계의 '-'는 0이라는 뜻인 경우가 많아서, 0으로 바꾸는 선택지도 같이 줘요(자동 적용에는 들어가지 않아요)
        alt: { label: c.missingMarks.fixZero, apply: (x) => ({ ...x, rows: x.rows.map((r) => r.map((v, i) => (nums.includes(i) && isMissing(v) ? "0" : v))) }) },
      });
    const blanks = d.rows.filter((r) => nums.some((i) => !real(r[i]))).length;
    if (blanks > 0)
      out.push({ id: "blanks", level: "warn", title: c.blanks.title(blanks), detail: c.blanks.detail, fix: { label: c.blanks.fix, auto: false, apply: (x) => ({ ...x, rows: x.rows.filter((r) => nums.every((i) => real(r[i]))) }) } });
    if (d.rows.some((r) => nums.some((i) => isNum(r[i] ?? "") && Number((r[i] ?? "").replace(/,/g, "")) < 0))) out.push({ id: "negative", level: "info", title: c.negative.title, detail: c.negative.detail });
  }
  const names = d.rows.map((r) => (r[0] ?? "").trim()).filter(Boolean);
  const dupNames = names.filter((v, i) => names.indexOf(v) !== i).length;
  // QA D-07: 맨 끝 줄이 합계 · 총계면 차트에 넣을 때 값이 두 번 더해져요
  const lastRow = d.rows[d.rows.length - 1];
  if (d.rows.length > 1 && lastRow && /^\s*(합계|총계|합|계|소계|전체|total|sum|grand total)\s*$/i.test(lastRow[0] ?? ""))
    out.push({ id: "total-row", level: "warn", title: c.totalRow.title, detail: c.totalRow.detail, fix: { label: c.totalRow.fix, auto: false, apply: (x) => ({ ...x, rows: x.rows.slice(0, -1) }) } });
  if (dupNames > 0) out.push({ id: "dup-labels", level: "info", title: c.dupLabels.title, detail: c.dupLabels.detail });
  return out;
}

/** 추천 고치기 모두 적용(auto만, 최대 8번 반복) */
export function autoFix(d: Raw) {
  let cur = d;
  const applied: string[] = [];
  for (let k = 0; k < 8; k++) {
    const it = checkData(cur).find((i) => i.fix?.auto);
    if (!it?.fix) break;
    cur = it.fix.apply(cur);
    applied.push(it.title);
  }
  return { data: cur, applied };
}

/** CSV 바이트 → 글자: UTF-8로 읽다가 깨지면 한글 CP949(EUC-KR)로 */
export function decodeText(buf: ArrayBuffer): { text: string; encoding: "utf-8" | "cp949" } {
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(buf), encoding: "utf-8" };
  } catch {
    return { text: new TextDecoder("euc-kr").decode(buf), encoding: "cp949" };
  }
}
