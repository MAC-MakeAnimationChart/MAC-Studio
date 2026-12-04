import type { ReactNode } from "react";
import { Reveal } from "@/components/reveal";

// Shared look of the sub pages (design handoff PageParts): a small violet label, a bold two-line title,
// optional lead. The site header and footer come from the layout, so there is no page shell here.

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-[14px] font-semibold tracking-[0.02em] text-[color:var(--violet-500)]">
      {children}
    </p>
  );
}

export function PageHero({
  eyebrow,
  title,
  lead,
  actions,
  children,
}: {
  eyebrow: string;
  title: readonly string[];
  lead?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pt-14 pb-16 sm:px-8 sm:pt-24 sm:pb-20">
      <div className="max-w-[720px]">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-5 text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
          {title.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </h1>
        {lead && (
          <p className="mt-6 text-[17px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
            {lead}
          </p>
        )}
        {actions && <div className="mt-10 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-14">{children}</div>}
    </section>
  );
}

export function BlockTitle({
  eyebrow,
  lines,
  lead,
}: {
  eyebrow?: string;
  lines: readonly string[];
  lead?: ReactNode;
}) {
  return (
    <Reveal className="max-w-[720px]">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2
        className={`${eyebrow ? "mt-5" : ""} text-[28px] leading-[1.35] font-bold tracking-[-0.02em] sm:text-[32px]`}
      >
        {lines.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </h2>
      {lead && (
        <p className="mt-5 text-[16px] leading-[1.7] text-[color:var(--c-text-4a5272)]">
          {lead}
        </p>
      )}
    </Reveal>
  );
}

// The grey slab with a white card on it (handoff LegalPage / editor panels).
export function CanvasCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-3xl bg-[var(--canvas)] p-2">
      <div className="rounded-2xl bg-[color:var(--c-bg-ffffff)] px-6 py-8 md:px-10 md:py-10">
        {children}
      </div>
    </div>
  );
}

export const pillPrimary =
  "inline-flex items-center justify-center rounded-full bg-[image:var(--gradient-brand)] px-7 py-3.5 text-[16px] font-semibold text-white transition hover:opacity-90";
export const pillSubtle =
  "inline-flex items-center justify-center rounded-full bg-[var(--control-subtle)] px-6 py-3 text-[15px] font-semibold text-[color:var(--c-text-0c1b4c)] transition hover:opacity-80";
