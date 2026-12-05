/**
 * exportChart — 화면의 차트 SVG를 그림 파일로 내려받아요(브라우저 안에서만, 서버로 보내지 않음).
 *  1) SVG를 복제해 토큰 색(var(--color-…))을 실제 색 값으로 바꾸고
 *  2) 고른 해상도(DPI)에 맞는 크기의 캔버스에 그린 뒤
 *  3) PNG·JPG는 캔버스 그대로, TIFF는 아래 encodeTiff(무압축 RGB 기본 TIFF)로 만들어요 — 라이브러리 없이.
 * 글꼴은 그림으로 바뀔 때 기기에 설치된 글꼴로 그려질 수 있어요(웹 글꼴은 SVG 그림 안에서 불러오지 못함).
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

/** RGBA 픽셀 → 무압축 RGB TIFF(리틀 엔디언, 한 덩어리, 해상도 태그 = 고른 DPI) */
export function encodeTiff(rgba: Uint8ClampedArray, w: number, h: number, dpi = 300) {
  const n = 12;
  const ifd = 8;
  const extra = ifd + 2 + n * 12 + 4; // 158
  const bps = extra;
  const xres = bps + 6;
  const yres = xres + 8;
  const data = yres + 8;
  const size = w * h * 3;
  const buf = new ArrayBuffer(data + size);
  const v = new DataView(buf);
  v.setUint8(0, 0x49);
  v.setUint8(1, 0x49);
  v.setUint16(2, 42, true);
  v.setUint32(4, ifd, true);
  v.setUint16(ifd, n, true);
  const SHORT = 3;
  const LONG = 4;
  const RATIONAL = 5;
  const entries: [number, number, number, number][] = [
    [256, LONG, 1, w],
    [257, LONG, 1, h],
    [258, SHORT, 3, bps],
    [259, SHORT, 1, 1],
    [262, SHORT, 1, 2],
    [273, LONG, 1, data],
    [277, SHORT, 1, 3],
    [278, LONG, 1, h],
    [279, LONG, 1, size],
    [282, RATIONAL, 1, xres],
    [283, RATIONAL, 1, yres],
    [296, SHORT, 1, 2],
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
  const out = new Uint8Array(buf, data);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    out[j] = rgba[i];
    out[j + 1] = rgba[i + 1];
    out[j + 2] = rgba[i + 2];
  }
  return new Blob([buf], { type: "image/tiff" });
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
    const blob =
      format === "TIFF"
        ? encodeTiff(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, dpi)
        : await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("blob"))), format === "PNG" ? "image/png" : "image/jpeg", 0.95));
    return save(blob, `${fileName}.${format === "JPG" ? "jpg" : format === "PNG" ? "png" : "tiff"}`);
  } finally {
    URL.revokeObjectURL(url);
  }
}
