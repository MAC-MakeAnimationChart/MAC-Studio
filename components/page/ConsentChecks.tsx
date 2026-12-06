"use client";

import Link from "next/link";
import { useState } from "react";
import { agree as c } from "@/content/legal";

export type Consent = { age: boolean; terms: boolean; privacy: boolean };
export const NO_CONSENT: Consent = { age: false, terms: false, privacy: false };
export const allAgreed = (v: Consent) => v.age && v.terms && v.privacy;

const row = "flex cursor-pointer items-center gap-3 text-body-md text-text-primary";
const box = "size-5 shrink-0 cursor-pointer accent-(--color-bg-brand)";
const view = "ml-1 text-body-sm text-text-tertiary underline underline-offset-2 hover:text-text-brand";

/**
 * 가입 동의 체크박스(이메일 가입과 소셜 가입이 함께 써요): 전체 동의 · 만 14세 이상 · 이용약관 · 개인정보 수집·이용.
 * 모두 빈 상태로 시작해야 해요(법무 확정본). 개인정보 수집·이용의 [보기]는 그 자리에서 펼쳐져요.
 */
export function ConsentChecks({ value, onChange, error, errorId }: { value: Consent; onChange: (next: Consent) => void; error?: string; errorId?: string }) {
  const [open, setOpen] = useState(false);
  const set = (patch: Partial<Consent>) => onChange({ ...value, ...patch });
  const props = { "aria-invalid": !!error, "aria-describedby": error ? errorId : undefined, className: box };
  return (
    <div className="flex flex-col gap-2.5">
      <label className={`${row} border-b border-border-default pb-2.5 font-semibold`}>
        <input
          type="checkbox"
          checked={allAgreed(value)}
          onChange={(e) => onChange({ age: e.target.checked, terms: e.target.checked, privacy: e.target.checked })}
          {...props}
        />
        {c.all}
      </label>
      <label className={row}>
        <input type="checkbox" checked={value.age} onChange={(e) => set({ age: e.target.checked })} {...props} />
        <span>
          <span className="font-semibold text-text-brand">{c.required}</span> {c.age}
        </span>
      </label>
      <div className="flex items-center">
        <label className={row}>
          <input type="checkbox" checked={value.terms} onChange={(e) => set({ terms: e.target.checked })} {...props} />
          <span>
            <span className="font-semibold text-text-brand">{c.required}</span> {c.terms}
          </span>
        </label>
        <Link href="/terms" target="_blank" className={view}>
          {c.view}
        </Link>
      </div>
      <div>
        <div className="flex items-center">
          <label className={row}>
            <input type="checkbox" checked={value.privacy} onChange={(e) => set({ privacy: e.target.checked })} {...props} />
            <span>
              <span className="font-semibold text-text-brand">{c.required}</span> {c.privacy}
            </span>
          </label>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={view}>
            {c.view}
          </button>
        </div>
        {open && (
          <div className="mt-2 rounded-md bg-bg-secondary px-4 py-3 text-body-sm text-text-secondary">
            <p className="font-semibold text-text-primary">{c.privacyTitle}</p>
            <ol className="mt-1.5 flex list-decimal flex-col gap-1 pl-5">
              {c.privacyItems.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <p className="mt-2">
              <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-text-brand">
                {c.privacyFull}
              </Link>
            </p>
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-body-sm text-status-error">
          {error}
        </p>
      )}
    </div>
  );
}
