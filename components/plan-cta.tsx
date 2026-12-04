"use client";

import Link from "next/link";
import { useUser } from "@/lib/auth";

// Button in the usage page's comparison table. Signed in: the member column says "이용 중" and cannot be pressed.
export function PlanCta({
  cta,
  current,
  pick,
}: {
  cta: { label: string; href: string };
  current?: string;
  pick: boolean;
}) {
  const user = useUser();
  const base =
    "inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-[15px] font-semibold transition";
  if (user && current) {
    return (
      <span
        aria-disabled
        className={`${base} bg-[var(--control-subtle)] text-[color:var(--c-text-99a1b1)]`}
      >
        {current}
      </span>
    );
  }
  return (
    <Link
      href={cta.href}
      className={`${base} ${pick ? "bg-[image:var(--gradient-brand)] text-white hover:opacity-90" : "bg-[var(--control-subtle)] text-[color:var(--c-text-0c1b4c)] hover:opacity-80"}`}
    >
      {cta.label}
    </Link>
  );
}
