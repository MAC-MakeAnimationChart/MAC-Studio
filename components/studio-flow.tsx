"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CloudUpload,
  FileSpreadsheet,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { DataCheck } from "@/components/data-check";
import { useUser } from "@/lib/auth";
import { ChartPicker } from "@/components/chart-picker";
import type { PreviewNodes } from "@/components/preview-nodes";
import {
  decodeText,
  parseCsv,
  sampleDataset,
  type Dataset,
  type Encoding,
} from "@/lib/csv";
import { hasBlockingIssue, inspectDataset } from "@/lib/data-check";
import { parseXlsx } from "@/lib/excel";
import { FREE_UPLOAD_MB, MEMBER_UPLOAD_MB } from "@/lib/limits";
import {
  hydrateWorkspace,
  loadDataset,
  selectChart,
  useWorkspace,
} from "@/lib/workspace";

// Extensions alone make Android (Galaxy) show the camera / photo shortcuts first. Listing the
// MIME types too tells the system picker these are documents, so it opens the file browser.
const UPLOAD_ACCEPT = [
  ".csv",
  ".xlsx",
  "text/csv",
  "text/comma-separated-values",
  "application/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
].join(",");

const TITLES = [
  ["차트로 만들 데이터를", "올려 주세요"],
  ["불러온 데이터를", "확인해 주세요"],
  ["만들고 싶은 차트를", "선택해 주세요"],
];
const STEP_LABELS = [
  "파일 올리기",
  "데이터 확인",
  "차트 선택",
  "편집 및 다운로드",
];
const cardBase = "rounded-3xl bg-[color:var(--c-bg-ffffff)]/90 text-left";
const pill =
  "inline-flex h-14 items-center justify-center rounded-full px-7 text-[17px] font-semibold transition active:scale-[0.97] disabled:pointer-events-none";
const pillBrand =
  pill +
  " bg-[image:var(--gradient-brand)] text-white hover:opacity-90 disabled:bg-none disabled:bg-[var(--control-subtle)] disabled:text-[color:var(--c-text-99a1b1)]";
const pillSoft =
  pill +
  " bg-[color:var(--c-bg-ffffff)]/80 text-[color:var(--c-text-0c1b4c)] hover:bg-[color:var(--c-bg-ffffff)] disabled:opacity-50";

export function StudioFlow({ previews }: { previews: PreviewNodes }) {
  const user = useUser();
  const member = user !== null;
  const uploadLimitMb = member ? MEMBER_UPLOAD_MB : FREE_UPLOAD_MB;
  const router = useRouter();
  const { dataset, chart } = useWorkspace();

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [encoding, setEncoding] = useState<Encoding | undefined>();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hydrateWorkspace();
  }, []);

  const onDataset = (ds: Dataset, enc?: Encoding) => {
    loadDataset(ds);
    setEncoding(enc);
    setError("");
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const isXlsx = lower.endsWith(".xlsx");
    if (!isXlsx && !lower.endsWith(".csv"))
      return setError(
        "CSV 또는 XLSX 파일만 지원해요. (.xls는 .xlsx로 저장해 주세요)",
      );
    if (file.size > uploadLimitMb * 1024 * 1024) {
      return setError(
        `파일이 ${uploadLimitMb} MB를 넘어요.${member ? "" : ` 회원가입하면 ${MEMBER_UPLOAD_MB} MB까지 올릴 수 있어요.`}`,
      );
    }
    try {
      if (isXlsx) {
        onDataset(await parseXlsx(file));
      } else {
        const { text, encoding: enc } = decodeText(await file.arrayBuffer());
        onDataset(parseCsv(text, file.name), enc);
      }
      // Straight to the data check, which explains anything that won't chart well.
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "파일을 읽을 수 없어요.");
    }
  };

  // Errors found by the data check (e.g. no numeric column) hold the user at step 2.
  const blocked = useMemo(
    () =>
      dataset ? hasBlockingIssue(inspectDataset(dataset, { encoding })) : false,
    [dataset, encoding],
  );

  const next = () => {
    if (step === 1) {
      if (!dataset)
        return setError("먼저 데이터를 업로드하거나 샘플 데이터를 선택하세요.");
      setError("");
      return setStep(2);
    }
    if (step === 2) {
      if (blocked)
        return setError(
          "빨간 항목을 먼저 고쳐 주세요. 고치기 버튼이 없으면 표를 고쳐서 다시 올려 주세요.",
        );
      setError("");
      return setStep(3);
    }
    if (!chart) return setError("차트를 하나 선택하세요.");
    router.push("/studio/loading");
  };

  return (
    <main className="start-sky min-h-[calc(100svh-var(--header-h))] text-[color:var(--c-text-0c1b4c)]">
      <div className="mx-auto flex max-w-[960px] flex-col items-center px-5 pt-12 pb-20 text-center sm:px-8 sm:pt-16">
        <ol
          className="mb-10 flex flex-wrap justify-center gap-1.5"
          aria-label="진행 단계"
        >
          {STEP_LABELS.map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = n < step;
            const clickable = n <= 3 && (n === 1 || dataset !== null);
            return (
              <li key={label}>
                <button
                  onClick={() => clickable && setStep(n)}
                  disabled={!clickable}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition ${active ? "bg-[color:var(--c-text-0c1b4c)] text-[color:var(--c-bg-ffffff)]" : done ? "bg-[color:var(--c-bg-ffffff)]/80 text-[color:var(--violet-500)]" : "bg-[color:var(--c-bg-ffffff)]/50 text-[color:var(--c-text-7b8497)]"} ${n === 4 || !clickable ? "opacity-60" : "hover:bg-[color:var(--c-bg-ffffff)]"}`}
                >
                  {done ? (
                    <Check size={14} aria-hidden />
                  ) : (
                    <span aria-hidden>{n}</span>
                  )}
                  {label}
                </button>
              </li>
            );
          })}
        </ol>

        <h1 className="text-[30px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
          {TITLES[step - 1].map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h1>

        {step === 1 && (
          <div className="mt-10 w-full max-w-[640px]">
            <input
              ref={fileRef}
              type="file"
              accept={UPLOAD_ACCEPT}
              className="hidden"
              onChange={(e) => {
                handleFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files[0]);
              }}
              className={`${cardBase} flex w-full flex-col items-center justify-center gap-2 px-6 py-12 text-center transition hover:bg-[color:var(--c-bg-ffffff)]`}
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-[color:var(--violet-50)] text-[color:var(--violet-500)]">
                {dataset ? (
                  <FileSpreadsheet size={24} />
                ) : (
                  <CloudUpload size={24} />
                )}
              </span>
              <span className="mt-2 text-[18px] font-bold">
                {dataset
                  ? `${dataset.name} 업로드 완료`
                  : "파일을 여기에 끌어다 놓거나 선택해 주세요"}
              </span>
              <span className="text-[14px] text-[color:var(--c-text-7b8497)]">
                {dataset
                  ? `${dataset.rows.length}행 · ${dataset.headers.length}열 · 눌러서 다른 파일 선택`
                  : `CSV·XLSX 파일 · 최대 ${uploadLimitMb}MB`}
              </span>
              {!dataset && (
                <span className="mt-3 inline-flex h-10 items-center rounded-full bg-[color:var(--violet-50)] px-4 text-[14px] font-semibold text-[color:var(--violet-500)]">
                  파일 선택
                </span>
              )}
            </button>
            <div className="mt-3 flex justify-center">
              <button
                onClick={() => {
                  onDataset(sampleDataset);
                  setStep(2);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[color:var(--c-bg-ffffff)]/70 px-5 py-2.5 text-[14px] font-semibold text-[color:var(--c-text-4a5272)] transition hover:bg-[color:var(--c-bg-ffffff)]"
              >
                <Plus size={15} aria-hidden /> 샘플 데이터로 시작하기
              </button>
            </div>
            <p className="mt-5 flex items-center justify-center gap-2 text-[13px] text-[color:var(--c-text-7b8497)]">
              <ShieldCheck size={14} className="shrink-0" aria-hidden />
              파일은 서버로 전송되지 않고, 내 브라우저 안에서만 처리돼요.
              <Link
                href="/guide"
                className="font-semibold text-[color:var(--violet-500)] hover:underline"
              >
                어떤 표가 좋은가요?
              </Link>
            </p>
          </div>
        )}

        {step === 2 && dataset && (
          <div className={`${cardBase} mt-10 w-full p-6 md:p-10`}>
            <DataCheck
              key={dataset.name}
              dataset={dataset}
              encoding={encoding}
              onChange={(ds) => onDataset(ds, encoding)}
            />
          </div>
        )}

        {step === 3 && dataset && (
          <div className="mt-10 w-full">
            <ChartPicker
              previews={previews}
              selected={chart?.type}
              onSelect={(name) => {
                setError("");
                selectChart(name);
              }}
            />
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-6 text-[14px] font-semibold text-[color:var(--c-text-e0553a)]"
          >
            {error}
          </p>
        )}

        <div className="mt-12 flex justify-center gap-2">
          {step > 1 && (
            <button
              onClick={() => setStep((n) => Math.max(1, n - 1))}
              className={pillSoft}
            >
              이전
            </button>
          )}
          <button onClick={next} className={pillBrand}>
            {step < 3 ? "다음" : "차트 만들기"}
          </button>
        </div>
      </div>
    </main>
  );
}
