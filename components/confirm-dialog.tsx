"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

type Props = {
  title: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  // red confirm button, for things that cannot be undone
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// "Are you sure?" dialog (same Alert Dialog look as MyPage). Render it only while a question is
// pending; the parent decides what happens on confirm. Focus starts on Cancel so a stray Enter never
// deletes anything.
export function ConfirmDialog({
  title,
  children,
  confirmLabel = "확인",
  cancelLabel = "취소",
  danger = false,
  onConfirm,
  onCancel,
}: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const cancelBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCancel();
      if (e.key !== "Tab" || !panel.current) return;
      // keep Tab inside the dialog
      const items = panel.current.querySelectorAll<HTMLElement>("button");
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
      className="fixed inset-0 z-(--z-editor) flex items-center justify-center bg-bg-inverse/40 p-5"
      onClick={onCancel}
    >
      <div
        ref={panel}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        onClick={(e) => e.stopPropagation()}
        className="menu-in w-full max-w-card-md rounded-2xl bg-bg-primary p-6"
      >
        <h2 id="confirm-title" className="text-title-sm text-text-primary">
          {title}
        </h2>
        <div id="confirm-desc" className="mt-2 text-body-md text-text-secondary">
          {children}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            ref={cancelBtn}
            type="button"
            onClick={onCancel}
            className="h-(--control-lg) rounded-md bg-(--color-canvas) text-body-md font-semibold text-text-primary transition-colors hover:bg-(--color-canvas-strong)"
          >
            {cancelLabel}
          </button>
          <Button variant={danger ? "danger" : "primary"} size="lg" className="w-full" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
