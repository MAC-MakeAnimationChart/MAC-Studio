/**
 * readTable — 시작하기 화면에서 올린 파일을 브라우저 안에서만 읽어 표로 바꿔요(서버로 보내지 않음).
 *  - CSV: 쉼표·탭·세미콜론 중 첫 줄에 가장 많은 것을 구분자로, 큰따옴표 칸 지원, 맨 앞 BOM 제거
 *  - XLSX: zip을 직접 풀어(DecompressionStream) 첫 번째 시트만 읽어요 — 외부 라이브러리 없이
 * 열 종류: 빈 칸을 뺀 값이 모두 숫자(1,204 같은 천 단위 쉼표 허용)면 '숫자', 아니면 '텍스트'.
 */
export type ColType = "number" | "text";
export type Table = { name: string; size: number; cols: { name: string; type: ColType }[]; rows: string[][]; total: number };

export const MAX_BYTES = 5 * 1024 * 1024;
// '.5' · '5.' · '1e3'도 숫자로 봐요(QA D-05: 데이터 확인의 isNum과 같은 판정이 되게) — 숫자가 하나는 있어야 해요
const NUM_SHAPE = /^[-+]?(\d+|\d{1,3}(,\d{3})+)?(\.\d*)?([eE][-+]?\d+)?$/;
const NUM = { test: (v: string) => /\d/.test(v) && NUM_SHAPE.test(v) };
/** 빈 값을 뜻하는 표시('-', 'N/A' …) — 숫자 열 판정과 데이터 확인에서 빈 칸으로 봐요(QA D-02) */
const MISSING = new Set(["-", "–", "—", ".", "..", "n/a", "na", "#n/a", "null", "nan", "없음", "해당없음"]);
/** 숫자 열에 들어갈 수 있는 값인지(빈 칸 · 없음 표시는 허용) */
export const isNumberCell = (v: string) => (v ?? "").trim() === "" || isMissing(v) || NUM.test(v.trim());
export const isMissing = (v: string) => MISSING.has((v ?? "").trim().toLowerCase());

export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, "");
  const first = text.split(/\r?\n/, 1)[0] ?? "";
  const delim = [",", "\t", ";"].map((d) => [d, first.split(d).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/* ── XLSX: 필요한 파일만 zip에서 꺼내요 ── */
async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function unzip(buf: ArrayBuffer, want: (name: string) => boolean): Promise<Map<string, string>> {
  const v = new DataView(buf);
  const u8 = new Uint8Array(buf);
  let end = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("not a zip");
  const count = v.getUint16(end + 10, true);
  let p = v.getUint32(end + 16, true);
  const dec = new TextDecoder();
  const out = new Map<string, string>();
  for (let k = 0; k < count; k++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nLen = v.getUint16(p + 28, true);
    const xLen = v.getUint16(p + 30, true);
    const cLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nLen));
    p += 46 + nLen + xLen + cLen;
    if (!want(name)) continue;
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    const raw = u8.subarray(start, start + size);
    out.set(name, dec.decode(method === 0 ? raw : await inflate(raw)));
  }
  return out;
}

function xml(s: string) {
  return new DOMParser().parseFromString(s, "application/xml");
}

/** 'BC12' → 열 번호(0부터) */
function colIndex(ref: string) {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, "")) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** 엑셀 셀 서식 → 날짜 · 시간 · 퍼센트 구분(QA D-01: 서식을 안 보면 날짜가 46027, 12%가 0.12로 읽혀요) */
type CellKind = "date" | "datetime" | "time" | "percent" | "";
const DATE_IDS = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58]);
const TIME_IDS = new Set([18, 19, 20, 21, 32, 33, 34, 35, 45, 46, 47]);
function kindOfFormat(code: string): CellKind {
  // 따옴표 · 대괄호([Red], [$-412]) · 이스케이프 글자는 서식 글자가 아니에요
  const f = code.replace(/"[^"]*"/g, "").replace(/\[[^\]]*\]/g, "").replace(/\\./g, "").toLowerCase();
  if (/[ymd]/.test(f.replace(/[eg]/g, "")) && !/^[#0,.?\s_*()%-]*$/.test(f)) return /h|s/.test(f) ? "datetime" : "date";
  if (/h|s/.test(f)) return "time";
  return f.includes("%") ? "percent" : "";
}
/** 셀 번호 s → 서식 종류 목록(styles.xml의 cellXfs 순서) */
function cellKinds(stylesXml: string | undefined): CellKind[] {
  if (!stylesXml) return [];
  const doc = xml(stylesXml);
  const custom = new Map<number, string>();
  for (const n of Array.from(doc.getElementsByTagName("numFmt"))) custom.set(Number(n.getAttribute("numFmtId")), n.getAttribute("formatCode") ?? "");
  const xfs = doc.getElementsByTagName("cellXfs")[0];
  return Array.from(xfs?.getElementsByTagName("xf") ?? []).map((x) => {
    const id = Number(x.getAttribute("numFmtId") ?? 0);
    if (custom.has(id)) return kindOfFormat(custom.get(id)!);
    if (id === 9 || id === 10) return "percent";
    if (DATE_IDS.has(id)) return "date";
    if (TIME_IDS.has(id)) return "time";
    return "";
  });
}
const p2 = (n: number) => String(n).padStart(2, "0");
/** 엑셀 일련번호 → 'YYYY-MM-DD' · 'YYYY-MM-DD HH:mm' · 'HH:mm' */
function serialText(v: string, kind: CellKind, date1904: boolean) {
  const n = Number(v);
  if (!Number.isFinite(n)) return v;
  const day = Math.floor(n);
  const secs = Math.round((n - day) * 86400);
  const hm = `${p2(Math.floor(secs / 3600) % 24)}:${p2(Math.floor((secs % 3600) / 60))}`;
  if (kind === "time") return hm;
  const d = new Date(Date.UTC(date1904 ? 1904 : 1899, date1904 ? 0 : 11, date1904 ? 1 : 30) + day * 86400000);
  const ymd = `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
  return kind === "datetime" && secs > 0 ? `${ymd} ${hm}` : ymd;
}

/** 엑셀 통합 문서의 시트 이름 목록(QA D-03: 시트가 둘 이상이면 고를 수 있게) */
export async function xlsxSheetNames(buf: ArrayBuffer): Promise<string[]> {
  const files = await unzip(buf, (n) => n === "xl/workbook.xml");
  const wb = files.get("xl/workbook.xml");
  return wb ? Array.from(xml(wb).getElementsByTagName("sheet")).map((x, i) => x.getAttribute("name") ?? `시트${i + 1}`) : [];
}

/** sheet: 읽을 시트 번호(0부터, 기본 첫 시트) */
export async function parseXlsx(buf: ArrayBuffer, sheetIndex = 0): Promise<string[][]> {
  const files = await unzip(buf, (n) => n === "xl/workbook.xml" || n === "xl/styles.xml" || n === "xl/_rels/workbook.xml.rels" || n === "xl/sharedStrings.xml" || n.startsWith("xl/worksheets/sheet"));
  // 첫 번째 시트 경로: workbook.xml의 첫 <sheet r:id> → rels의 Target
  let sheetPath = "xl/worksheets/sheet1.xml";
  const wb = files.get("xl/workbook.xml");
  const rels = files.get("xl/_rels/workbook.xml.rels");
  if (wb && rels) {
    const first = xml(wb).getElementsByTagName("sheet")[sheetIndex] ?? xml(wb).getElementsByTagName("sheet")[0];
    const rid = first?.getAttribute("r:id");
    const rel = Array.from(xml(rels).getElementsByTagName("Relationship")).find((r) => r.getAttribute("Id") === rid);
    const target = rel?.getAttribute("Target");
    if (target) sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  }
  const kinds = cellKinds(files.get("xl/styles.xml"));
  const date1904 = /date1904=["'](1|true)["']/i.test(wb ?? "");
  const shared: string[] = [];
  const ss = files.get("xl/sharedStrings.xml");
  if (ss) {
    for (const si of Array.from(xml(ss).getElementsByTagName("si"))) {
      // 후리가나(rPh) 안의 글자는 빼요
      shared.push(
        Array.from(si.getElementsByTagName("t"))
          .filter((t) => t.parentElement?.tagName !== "rPh" && t.parentElement?.parentElement?.tagName !== "rPh")
          .map((t) => t.textContent ?? "")
          .join(""),
      );
    }
  }
  const sheet = files.get(sheetPath);
  if (!sheet) throw new Error("no sheet");
  const rows: string[][] = [];
  for (const r of Array.from(xml(sheet).getElementsByTagName("row"))) {
    const row: string[] = [];
    for (const c of Array.from(r.getElementsByTagName("c"))) {
      const i = colIndex(c.getAttribute("r") ?? "A");
      const t = c.getAttribute("t");
      const v = c.getElementsByTagName("v")[0]?.textContent ?? "";
      let val = v;
      if (t === "s") val = shared[Number(v)] ?? "";
      else if (t === "inlineStr") val = c.getElementsByTagName("t")[0]?.textContent ?? "";
      else if (t === "b") val = v === "1" ? "TRUE" : "FALSE";
      else if ((t === null || t === "n") && v !== "") {
        const kind = kinds[Number(c.getAttribute("s") ?? 0)] ?? "";
        if (kind === "percent") val = `${Number((Number(v) * 100).toFixed(10))}%`;
        else if (kind) val = serialText(v, kind, date1904);
      }
      while (row.length < i) row.push("");
      row[i] = val;
    }
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** 열 이름 + 값 줄 → 열 종류(빈 칸을 뺀 값이 모두 숫자면 '숫자') */
export function inferCols(names: string[], body: string[][]) {
  const width = body.reduce((m, r) => Math.max(m, r.length), names.length);
  return Array.from({ length: width }, (_, i) => {
    const vals = body.map((r) => (r[i] ?? "").trim()).filter((v) => v !== "" && !isMissing(v));
    const type: ColType = vals.length > 0 && vals.every((v) => NUM.test(v)) ? "number" : "text";
    return { name: (names[i] ?? "").trim() || `열 ${i + 1}`, type };
  });
}

/** 2차원 배열 → 표(첫 줄 = 항목 이름). 값 줄이 없으면 null */
export function toTable(name: string, size: number, grid: string[][]): Table | null {
  if (grid.length < 2) return null;
  const width = grid.reduce((m, r) => Math.max(m, r.length), 0);
  const head = grid[0];
  const body = grid.slice(1).map((r) => Array.from({ length: width }, (_, i) => (r[i] ?? "").trim()));
  return { name, size, cols: inferCols(head, body), rows: body, total: body.length };
}

/** 표 → CSV 글자(엑셀에서 한글이 깨지지 않게 BOM을 붙여 내려받아요) */
export function toCsv(names: string[], rows: string[][]) {
  const esc = (v: string) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [names, ...rows].map((r) => r.map((v) => esc(v ?? "")).join(",")).join("\r\n");
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n}B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)}KB`;
  return `${(n / 1024 / 1024).toFixed(1)}MB`;
}
