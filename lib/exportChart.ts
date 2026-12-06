/**
 * exportChart — 화면의 차트 SVG를 그림 파일로 내려받아요(브라우저 안에서만, 서버로 보내지 않음).
 *  1) SVG를 복제해 토큰 색(var(--color-…))을 실제 색 값으로 바꾸고
 *  2) 고른 해상도(DPI)에 맞는 크기의 캔버스에 그린 뒤
 *  3) PNG·JPG는 캔버스 그대로, TIFF는 아래 encodeTiff(LZW 압축 RGB TIFF)로 만들어요 — 라이브러리 없이.
 * 글꼴: 웹 글꼴은 SVG 그림 안에서 불러오지 못해서, 차트 글꼴 목록(lib/chart-fonts.ts)은 PC에 설치된 글꼴만 써요.
 */
export type ExportFormat = "JPG" | "PNG" | "TIFF";
/** 차트 SVG 1단위 = 1/144인치 → 300 DPI면 960 → 2,000px(팀 서비스와 같은 출력 크기) */
export const BASE_PPI = 144;
export const exportPixels = (w: number, h: number, dpi: number) => ({ w: Math.round((w * dpi) / BASE_PPI), h: Math.round((h * dpi) / BASE_PPI) });

/** source: 화면에 있는 원본 SVG — 그 자리의 토큰 값(밤 모드에서도 '종이' 값, data-paper)으로 바꿔요 */
function resolveVars(svg: SVGSVGElement, source: Element) {
  const root = getComputedStyle(source);
  const fallback = root.getPropertyValue("--color-text-primary").trim();
  const swap = (v: string) => v.replace(/var\((--[\w-]+)\)/g, (_, name: string) => root.getPropertyValue(name).trim() || fallback);
  svg.querySelectorAll("*").forEach((el) => {
    for (const a of ["fill", "stroke", "stop-color"]) {
      const v = el.getAttribute(a);
      if (v && v.includes("var(")) el.setAttribute(a, swap(v));
    }
  });
  return svg;
}

/**
 * TIFF용 LZW 압축(MSB 먼저 · 코드 폭 9~12비트, libtiff와 같은 코드 폭 전환 규칙). 한 줄무늬(strip)마다 따로 압축해요.
 * 사전은 (앞 코드 << 8 | 바이트) 위치에 코드를 적는 표 + 세대 표시로 재설정 비용을 없앴어요.
 */
const LZW_TABLE = new Uint16Array(1 << 20);
const LZW_STAMP = new Uint32Array(1 << 20);
let lzwGen = 0;
function lzwCompress(src: Uint8Array) {
  const out = new Uint8Array(Math.ceil(src.length * 1.5) + 16);
  let o = 0;
  let acc = 0;
  let nacc = 0;
  let bits = 9;
  let next = 258;
  lzwGen++;
  const put = (code: number) => {
    acc = (acc << bits) | code;
    nacc += bits;
    while (nacc >= 8) {
      out[o++] = (acc >>> (nacc - 8)) & 255;
      nacc -= 8;
    }
    acc &= (1 << nacc) - 1;
  };
  put(256);
  let w = src[0];
  for (let i = 1; i < src.length; i++) {
    const key = (w << 8) | src[i];
    if (LZW_STAMP[key] === lzwGen) {
      w = LZW_TABLE[key];
      continue;
    }
    put(w);
    LZW_STAMP[key] = lzwGen;
    LZW_TABLE[key] = next++;
    if (next === 4094) {
      put(256);
      lzwGen++;
      next = 258;
      bits = 9;
    } else if (next > (1 << bits) - 1) bits++;
    w = src[i];
  }
  put(w);
  next++;
  if (next === 4094) {
    put(256);
    bits = 9;
  } else if (next > (1 << bits) - 1) bits++;
  put(257);
  if (nacc > 0) out[o++] = (acc << (8 - nacc)) & 255;
  return out.subarray(0, o);
}

/** RGBA 픽셀 → LZW 압축 RGB TIFF(리틀 엔디언, 줄무늬 여러 개, 수평 예측, 해상도 태그 = 고른 DPI) — 저널 제출용으로 파일이 작아요(QA X-02) */
export function encodeTiff(rgba: Uint8ClampedArray, w: number, h: number, dpi = 300) {
  const rps = Math.max(1, Math.min(h, Math.floor(65536 / (w * 3))));
  const strips: Uint8Array[] = [];
  const row = new Uint8Array(w * 3);
  for (let y0 = 0; y0 < h; y0 += rps) {
    const rows = Math.min(rps, h - y0);
    const raw = new Uint8Array(rows * w * 3);
    for (let r = 0; r < rows; r++) {
      let q = (y0 + r) * w * 4;
      for (let j = 0; j < w * 3; j += 3, q += 4) {
        row[j] = rgba[q];
        row[j + 1] = rgba[q + 1];
        row[j + 2] = rgba[q + 2];
      }
      const base = r * w * 3;
      // 수평 예측(predictor 2): 앞 픽셀과의 차이를 저장해요
      for (let j = w * 3 - 1; j >= 3; j--) raw[base + j] = (row[j] - row[j - 3]) & 255;
      for (let j = 0; j < 3; j++) raw[base + j] = row[j];
    }
    strips.push(lzwCompress(raw));
  }
  const N = strips.length;
  const n = 13;
  const ifd = 8;
  const bps = ifd + 2 + n * 12 + 4;
  const xres = bps + 6;
  const yres = xres + 8;
  const offs = yres + 8;
  const cnts = offs + (N > 1 ? 4 * N : 0);
  const data = cnts + (N > 1 ? 4 * N : 0);
  const total = data + strips.reduce((s, x) => s + x.length, 0);
  const buf = new ArrayBuffer(total);
  const v = new DataView(buf);
  v.setUint8(0, 0x49);
  v.setUint8(1, 0x49);
  v.setUint16(2, 42, true);
  v.setUint32(4, ifd, true);
  v.setUint16(ifd, n, true);
  const SHORT = 3;
  const LONG = 4;
  const RATIONAL = 5;
  let at = data;
  const startAt = strips.map((x) => {
    const p = at;
    at += x.length;
    return p;
  });
  const entries: [number, number, number, number][] = [
    [256, LONG, 1, w],
    [257, LONG, 1, h],
    [258, SHORT, 3, bps],
    [259, SHORT, 1, 5],
    [262, SHORT, 1, 2],
    [273, LONG, N, N > 1 ? offs : startAt[0]],
    [277, SHORT, 1, 3],
    [278, LONG, 1, rps],
    [279, LONG, N, N > 1 ? cnts : strips[0].length],
    [282, RATIONAL, 1, xres],
    [283, RATIONAL, 1, yres],
    [296, SHORT, 1, 2],
    [317, SHORT, 1, 2],
  ];
  entries.forEach(([tag, type, count, value], i) => {
    const p = ifd + 2 + i * 12;
    v.setUint16(p, tag, true);
    v.setUint16(p + 2, type, true);
    v.setUint32(p + 4, count, true);
    if (type === SHORT && count === 1) v.setUint16(p + 8, value, true);
    else v.setUint32(p + 8, value, true);
  });
  v.setUint32(ifd + 2 + n * 12, 0, true);
  for (let i = 0; i < 3; i++) v.setUint16(bps + i * 2, 8, true);
  v.setUint32(xres, dpi, true);
  v.setUint32(xres + 4, 1, true);
  v.setUint32(yres, dpi, true);
  v.setUint32(yres + 4, 1, true);
  if (N > 1)
    strips.forEach((x, i) => {
      v.setUint32(offs + i * 4, startAt[i], true);
      v.setUint32(cnts + i * 4, x.length, true);
    });
  const bytes = new Uint8Array(buf);
  strips.forEach((x, i) => bytes.set(x, startAt[i]));
  return new Blob([buf], { type: "image/tiff" });
}

/** 표준 CRC-32(PNG 청크 검사값) */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(bytes: Uint8Array) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/** PNG: IHDR 바로 뒤에 pHYs 청크(미터당 픽셀)를 넣어 DPI를 적어요(QA X-01) */
async function pngWithDpi(blob: Blob, dpi: number) {
  const src = new Uint8Array(await blob.arrayBuffer());
  const ppm = Math.round(dpi / 0.0254);
  const c = new Uint8Array(21); // 길이 4 + 'pHYs' 4 + 데이터 9 + CRC 4
  const v = new DataView(c.buffer);
  v.setUint32(0, 9);
  c.set([0x70, 0x48, 0x59, 0x73], 4);
  v.setUint32(8, ppm);
  v.setUint32(12, ppm);
  c[16] = 1; // 단위: 미터
  v.setUint32(17, crc32(c.subarray(4, 17)));
  const at = 33; // PNG 서명 8 + IHDR 25
  return new Blob([src.subarray(0, at), c, src.subarray(at)], { type: "image/png" });
}
/** JPG: JFIF APP0의 밀도 단위를 inch로, 가로·세로 밀도를 DPI로(없으면 SOI 뒤에 새로 넣어요) */
async function jpgWithDpi(blob: Blob, dpi: number) {
  const b = new Uint8Array(await blob.arrayBuffer());
  const jfif = b[2] === 0xff && b[3] === 0xe0 && b[6] === 0x4a && b[7] === 0x46 && b[8] === 0x49 && b[9] === 0x46;
  if (jfif) {
    b[13] = 1;
    b[14] = dpi >> 8;
    b[15] = dpi & 255;
    b[16] = dpi >> 8;
    b[17] = dpi & 255;
    return new Blob([b], { type: "image/jpeg" });
  }
  const seg = new Uint8Array([0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0]);
  return new Blob([b.subarray(0, 2), seg, b.subarray(2)], { type: "image/jpeg" });
}

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  const href = URL.createObjectURL(blob);
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 2000);
  return name;
}

/** 표 데이터(CSV) 내려받기 — 엑셀에서 한글이 깨지지 않게 BOM */
export function exportCsv(csv: string, fileName: string) {
  return save(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }), `${fileName}.csv`);
}

export async function exportChart(svgEl: SVGSVGElement, format: ExportFormat, fileName: string, width: number, height: number, dpi = 300) {
  const svg = resolveVars(svgEl.cloneNode(true) as SVGSVGElement, svgEl);
  const px = exportPixels(width, height, dpi);
  svg.setAttribute("width", String(px.w));
  svg.setAttribute("height", String(px.h));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((ok, fail) => {
      img.onload = () => ok();
      img.onerror = () => fail(new Error("svg"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = px.w;
    canvas.height = px.h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    let blob =
      format === "TIFF"
        ? encodeTiff(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, dpi)
        : await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("blob"))), format === "PNG" ? "image/png" : "image/jpeg", 0.95));
    if (format === "PNG") blob = await pngWithDpi(blob, dpi);
    else if (format === "JPG") blob = await jpgWithDpi(blob, dpi);
    return save(blob, `${fileName}.${format === "JPG" ? "jpg" : format === "PNG" ? "png" : "tiff"}`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
