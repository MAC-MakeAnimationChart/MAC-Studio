"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Download, Lock } from "lucide-react";
import { useAuthModal } from "@/components/auth-modal";
import { ChartView } from "@/components/charts/chart-view";
import type { ChartSpec } from "@/lib/chart-spec";
import type { Dataset } from "@/lib/csv";
import {
  exportCsv,
  exportJpg,
  exportPng,
  exportTiff,
  outputSize,
  renderCanvas,
} from "@/lib/export";
import { prepareData } from "@/lib/chart-data";
import { getChart } from "@/components/charts/registry";
import { canExportMp4, exportGif, exportMp4 } from "@/lib/export-video";

type Format = { id: string; label: string; desc: string };

// Only what Studio can export today. Add a format here when it is actually built.
// Two separate things can be taken out: the finished chart (an image) or the dataset behind it.
const IMAGE_FORMATS: Format[] = [
  { id: "jpg", label: "JPG", desc: "용량이 작은 이미지" },
  { id: "png", label: "PNG", desc: "발표·문서용 이미지" },
  { id: "tiff", label: "TIFF", desc: "인쇄·논문 제출용 이미지" },
];
// Only the bar chart race moves, so only it gets video formats.
const RACE_TYPE = "바 차트 레이스";
const VIDEO_FORMATS: Format[] = [
  { id: "gif", label: "GIF", desc: "어디서나 재생되는 움직이는 그림" },
  { id: "mp4", label: "MP4", desc: "선명하고 용량이 작은 영상" },
];
// How long the race takes to move from one time point to the next.
const SPEEDS: [number, string][] = [
  [2, "느리게"],
  [1, "보통"],
  [0.5, "빠르게"],
];
const GIF_SCALE = 1.5;
const MP4_SCALE = 2;
const DATA_FORMATS: Format[] = [
  { id: "csv", label: "CSV", desc: "표 데이터 (엑셀에서 열려요)" },
];

type Kind = "chart" | "data";
const KINDS: [Kind, string][] = [
  ["chart", "결과물 추출"],
  ["data", "데이터셋 추출"],
];

const DPIS = [300, 600];
const GUEST_MAX_DPI = 300; // 600 dpi is a member feature

type Props = {
  getSvg: () => SVGSVGElement | null;
  dataset: Dataset;
  baseName: string;
  member: boolean;
  spec?: ChartSpec;
};

export function ExportMenu({ getSvg, dataset, baseName, member, spec }: Props) {
  const openAuth = useAuthModal();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("chart");
  const [imageFormat, setFormat] = useState("png");
  const format = kind === "data" ? "csv" : imageFormat;
  const isRace = spec?.type === RACE_TYPE;
  const formats =
    kind === "data"
      ? DATA_FORMATS
      : isRace
        ? [...IMAGE_FORMATS, ...VIDEO_FORMATS]
        : IMAGE_FORMATS;
  const [seconds, setSeconds] = useState(1);
  const [progress, setProgress] = useState<number | null>(null);
  const [chosenDpi, setDpi] = useState(300);
  const dpi = member ? chosenDpi : Math.min(chosenDpi, GUEST_MAX_DPI);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isVideo = format === "gif" || format === "mp4";
  const isImage = format !== "csv" && !isVideo;
  const svg = open ? getSvg() : null;
  const size = svg && isImage ? outputSize(svg, dpi) : null;
  const tiffMb =
    size && format === "tiff"
      ? Math.round((size.width * size.height * 3) / 1024 / 1024)
      : null;

  // Draws the race at any point in time (a fractional row index is between two rows) on a canvas.
  const makeDraw = (scale: number) => {
    const host = document.createElement("div");
    const root = createRoot(host);
    const draw = async (frame: number) => {
      flushSync(() =>
        root.render(<ChartView dataset={dataset} spec={{ ...spec!, frame }} />),
      );
      const el = host.querySelector("svg");
      if (!el) throw new Error("영상을 만들지 못했어요.");
      return (await renderCanvas(el as SVGSVGElement, 96 * scale)).canvas;
    };
    return { draw, close: () => root.unmount() };
  };

  const makeVideo = async () => {
    if (!spec) return;
    const def = getChart(spec.type);
    const times = prepareData(
      dataset,
      spec,
      def.supports.sortable,
      def.sort,
      !!def.supports.observations,
    ).labels.length;
    const job = {
      count: times,
      secondsPerStep: seconds,
      onProgress: setProgress,
    };
    const { draw, close } = makeDraw(format === "gif" ? GIF_SCALE : MP4_SCALE);
    try {
      setProgress(0);
      if (format === "gif") await exportGif(draw, job, baseName);
      else await exportMp4(draw, job, baseName);
    } finally {
      close();
      setProgress(null);
    }
  };

  const download = async () => {
    setBusy(true);
    setError("");
    try {
      if (format === "csv") return exportCsv(dataset, baseName);
      if (isVideo) return await makeVideo();
      const el = getSvg();
      if (!el) return;
      if (format === "jpg") await exportJpg(el, baseName, dpi);
      else if (format === "png") await exportPng(el, baseName, dpi);
      else if (format === "tiff") await exportTiff(el, baseName, dpi);
    } catch (e) {
      setError(e instanceof Error ? e.message : "내보내기에 실패했어요.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-1.5 rounded-lg border border-[color:var(--c-border-b9bfd3)] bg-[color:var(--c-bg-ffffff)] px-4 py-2 text-[12px] font-bold text-[color:var(--c-text-0c1b4c)] hover:bg-[color:var(--c-bg-fafafc)]"
      >
        <Download size={14} /> 추출하기
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="추출하기"
          className="absolute right-0 top-full z-30 mt-2 w-[340px] max-w-[calc(100vw-24px)] rounded-lg border border-[color:var(--c-border-e5e8f0)] bg-[color:var(--c-bg-ffffff)] p-4 shadow-[0_12px_40px_rgba(12,27,76,0.14)]"
        >
          <div
            role="tablist"
            aria-label="추출 대상"
            className="grid grid-cols-2 gap-1 rounded-lg bg-[color:var(--c-bg-f1f3f9)] p-1"
          >
            {KINDS.map(([key, text]) => (
              <button
                key={key}
                role="tab"
                aria-selected={kind === key}
                onClick={() => setKind(key)}
                className={`rounded-md py-1.5 text-[12px] font-bold transition ${kind === key ? "bg-[color:var(--c-bg-ffffff)] text-[color:var(--c-text-0c1b4c)] shadow-sm" : "text-[color:var(--c-text-7b8497)]"}`}
              >
                {text}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-[color:var(--c-text-7b8497)]">
            {kind === "chart"
              ? "지금 보이는 차트를 이미지 파일로 내려받아요."
              : "차트가 아니라, 이 차트를 만든 원본 표를 내려받아요."}
          </p>
          <div className="mt-4 text-[12px] font-bold">파일 형식</div>
          <div
            role="radiogroup"
            aria-label="파일 형식"
            className="mt-2 flex flex-col gap-1.5"
          >
            {formats.map((f) => (
              <button
                key={f.id}
                role="radio"
                aria-checked={format === f.id}
                onClick={() => setFormat(f.id)}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${format === f.id ? "border-[color:var(--c-border-4f7cf5)] bg-[color:var(--c-bg-f3f7ff)]" : "border-[color:var(--c-border-e3e6f0)] hover:border-[color:var(--c-border-c7d6fa)]"}`}
              >
                <span
                  className={`size-3.5 shrink-0 rounded-full border ${format === f.id ? "border-[4px] border-[color:var(--c-border-2f66f5)]" : "border-[color:var(--c-border-c9cedb)]"}`}
                />
                <span className="w-10 shrink-0 text-[12px] font-bold">
                  {f.label}
                </span>
                <span className="min-w-0 flex-1 text-[11px] text-[color:var(--c-text-7b8497)]">
                  {f.desc}
                </span>
              </button>
            ))}
          </div>

          {isVideo && (
            <>
              <div className="mt-4 text-[12px] font-bold">시점 사이 속도</div>
              <div
                role="radiogroup"
                aria-label="시점 사이 속도"
                className="mt-2 grid grid-cols-3 gap-1.5"
              >
                {SPEEDS.map(([value, text]) => (
                  <button
                    key={value}
                    role="radio"
                    aria-checked={seconds === value}
                    onClick={() => setSeconds(value)}
                    className={`rounded-lg border px-2 py-2 text-[12px] font-bold transition ${seconds === value ? "border-[color:var(--c-border-4f7cf5)] bg-[color:var(--c-bg-f3f7ff)] text-[color:var(--c-text-1f44b3)]" : "border-[color:var(--c-border-e3e6f0)] hover:border-[color:var(--c-border-c7d6fa)]"}`}
                  >
                    {text}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-[1.6] text-[color:var(--c-text-7b8497)]">
                지금 보이는 장면이 아니라 처음부터 끝까지 움직이는 영상으로
                만들어요. 시점이 많거나 느리게 할수록 오래 걸려요.
                {format === "mp4" && !canExportMp4()
                  ? " 이 브라우저는 MP4를 만들 수 없어요. 최신 크롬·엣지·사파리를 쓰거나 GIF를 골라 주세요."
                  : ""}
              </p>
            </>
          )}

          {isImage && (
            <>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-[12px] font-bold">해상도 (DPI)</div>
              </div>
              <div
                role="radiogroup"
                aria-label="해상도"
                className="mt-2 grid grid-cols-2 gap-1.5"
              >
                {DPIS.map((value) => {
                  const locked = !member && value > GUEST_MAX_DPI;
                  return (
                    <button
                      key={value}
                      role="radio"
                      aria-checked={dpi === value}
                      aria-disabled={locked || !isImage}
                      disabled={!isImage}
                      onClick={() => {
                        if (locked) {
                          setOpen(false);
                          openAuth("signup");
                        } else setDpi(value);
                      }}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[12px] font-bold transition ${dpi === value && isImage ? "border-[color:var(--c-border-4f7cf5)] bg-[color:var(--c-bg-f3f7ff)] text-[color:var(--c-text-1f44b3)]" : "border-[color:var(--c-border-e3e6f0)]"} ${!isImage ? "cursor-not-allowed bg-[color:var(--c-bg-fafafc)] opacity-60" : locked ? "bg-[color:var(--c-bg-fafafc)] text-[color:var(--c-text-9aa1b8)]" : "hover:border-[color:var(--c-border-c7d6fa)]"}`}
                    >
                      {locked && <Lock size={12} />}
                      {value}
                    </button>
                  );
                })}
              </div>
              {!member && isImage && (
                <p className="mt-2 text-[11px] text-[color:var(--c-text-4a5272)]">
                  비회원은 300 DPI까지예요.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openAuth("signup");
                    }}
                    className="font-bold text-[color:var(--c-text-2f66f5)] hover:underline"
                  >
                    회원가입하면 600 DPI
                  </button>
                  를 쓸 수 있어요.
                </p>
              )}
              <p className="mt-2 text-[11px] leading-[1.6] text-[color:var(--c-text-7b8497)]">
                DPI는 이미지가 얼마나 선명한지를 나타내요. 숫자가 클수록
                선명하지만 파일이 커져요. 보고서·발표는 300, 큰 인쇄물은 600을
                권장해요.
              </p>
              {size && (
                <p className="mt-1.5 text-[11px] text-[color:var(--c-text-4a5272)]">
                  출력 크기 약 {size.width.toLocaleString()} ×{" "}
                  {size.height.toLocaleString()} px
                  {tiffMb ? ` · TIFF는 압축하지 않아 약 ${tiffMb} MB예요` : ""}
                </p>
              )}
            </>
          )}

          <button
            onClick={download}
            disabled={busy}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[color:var(--c-bg-2f66f5)] py-2.5 text-[13px] font-bold text-white hover:bg-[color:var(--c-bg-2757d6)] disabled:opacity-60"
          >
            <Download size={14} />{" "}
            {busy
              ? progress !== null
                ? `만드는 중… ${Math.round(progress * 100)}%`
                : "만드는 중…"
              : "내려받기"}
          </button>
          {error && (
            <p
              role="alert"
              className="mt-2 text-[11px] font-semibold text-[color:var(--c-text-e0553a)]"
            >
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
