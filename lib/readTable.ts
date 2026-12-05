/**
 * readTable — 시작하기 화면에서 올린 파일을 브라우저 안에서만 읽어 표로 바꿔요(서버로 보내지 않음).
 *  - CSV: 쉼표·탭·세미콜론 중 첫 줄에 가장 많은 것을 구분자로, 큰따옴표 칸 지원, 맨 앞 BOM 제거
 *  - XLSX: zip을 직접 풀어(DecompressionStream) 첫 번째 시트만 읽어요 — 외부 라이브러리 없이
 * 열 종류: 빈 칸을 뺀 값이 모두 숫자(1,204 같은 천 단위 쉼표 허용)면 '숫자', 아니면 '텍스트'.
 */
export type ColType = "number" | "text";
export type Table = { name: string; size: number; cols: { name: string; type: ColType }[]; rows: string[][]; total: number };

export const MAX_BYTES = 5 * 1024 * 1024;
const NUM = /^[-+]?(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/;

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

export async function parseXlsx(buf: ArrayBuffer): Promise<string[][]> {
  const files = await unzip(buf, (n) => n === "xl/workbook.xml" || n === "xl/_rels/workbook.xml.rels" || n === "xl/sharedStrings.xml" || n.startsWith("xl/worksheets/sheet"));
  // 첫 번째 시트 경로: workbook.xml의 첫 <sheet r:id> → rels의 Target
  let sheetPath = "xl/worksheets/sheet1.xml";
  const wb = files.get("xl/workbook.xml");
  const rels = files.get("xl/_rels/workbook.xml.rels");
  if (wb && rels) {
    const first = xml(wb).getElementsByTagName("sheet")[0];
    const rid = first?.getAttribute("r:id");
    const rel = Array.from(xml(rels).getElementsByTagName("Relationship")).find((r) => r.getAttribute("Id") === rid);
    const target = rel?.getAttribute("Target");
    if (target) sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target}`;
  }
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
      while (row.length < i) row.push("");
      row[i] = val;
    }
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/** 열 이름 + 값 줄 → 열 종류(빈 칸을 뺀 값이 모두 숫자면 '숫자') */
export function inferCols(names: string[], body: string[][]) {
  const width = Math.max(names.length, ...body.map((r) => r.length));
  return Array.from({ length: width }, (_, i) => {
    const vals = body.map((r) => (r[i] ?? "").trim()).filter((v) => v !== "");
    const type: ColType = vals.length > 0 && vals.every((v) => NUM.test(v)) ? "number" : "text";
    return { name: (names[i] ?? "").trim() || `열 ${i + 1}`, type };
  });
}

/** 2차원 배열 → 표(첫 줄 = 항목 이름). 값 줄이 없으면 null */
export function toTable(name: string, size: number, grid: string[][]): Table | null {
  if (grid.length < 2) return null;
  const width = Math.max(...grid.map((r) => r.length));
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
