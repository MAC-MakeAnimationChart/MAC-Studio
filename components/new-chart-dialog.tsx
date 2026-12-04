"use client";

import { useEffect, useRef } from "react";
import { catalogByFamily } from "@/lib/chart-catalog";

type Props = {
  datasetName: string;
  onPick: (type: string) => void;
  onCancel: () => void;
};

// Asks only for the chart type when a saved dataset gets a new chart (mypage), so the dataset cannot
// be swapped on the way. Opens like ConfirmDialog: Esc and the backdrop close it, focus stays inside.
export function NewChartDialog({ datasetName, onPick, onCancel }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button[data-pick]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCancel();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>(
        "button:not(:disabled)",
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060115]/50 px-4 py-6"
      onClick={onCancel}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-chart-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full w-full max-w-[520px] flex-col rounded-lg border border-[color:var(--c-border-e5e8f0)] bg-[color:var(--c-bg-ffffff)] p-6 shadow-[0_20px_60px_rgba(12,27,76,0.3)]"
      >
        <h2 id="new-chart-title" className="text-[17px] font-bold">
          어떤 차트로 만들까요?
        </h2>
        <p className="mt-1 text-[13px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
          <b className="break-all">&ldquo;{datasetName}&rdquo;</b> 데이터셋으로
          만들 차트 종류를 골라 주세요. 새 차트는 이 데이터셋 폴더에 저장돼요.
        </p>
        <div className="mt-4 flex flex-col gap-4 overflow-y-auto pr-1">
          {catalogByFamily().map(({ family, items }) => (
            <div key={family} className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold text-[color:var(--c-text-99a1b1)]">
                {family}
              </span>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {items.map((item) => (
                  <button
                    key={item.ko}
                    type="button"
                    data-pick
                    disabled={!item.available}
                    onClick={() => onPick(item.ko)}
                    className="flex flex-col rounded-lg border border-[color:var(--c-border-e3e6f0)] px-3 py-2 text-left hover:border-[color:var(--c-border-4f7cf5)] hover:bg-[color:var(--c-bg-f3f7ff)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[color:var(--c-border-e3e6f0)] disabled:hover:bg-transparent"
                  >
                    <span className="text-[13px] font-bold">{item.ko}</span>
                    <span className="text-[11px] text-[color:var(--c-text-99a1b1)]">
                      {item.available ? item.en : "준비 중"}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[color:var(--c-border-e4e7ee)] px-4 py-2 text-[12px] font-bold text-[color:var(--c-text-667087)] hover:bg-[color:var(--c-bg-fafbfc)]"
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
