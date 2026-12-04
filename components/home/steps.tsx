"use client";

import Link from "next/link";
import { useRef } from "react";
import { Eyebrow } from "@/components/home/features";
import { STEPS } from "@/lib/home-content";
import { clamp, useScenes, useScrollPx } from "@/lib/use-scroll";

// "How it works": a pinned scene on desktop (scroll moves from step 1 to 4), a plain card grid on
// phones and with "reduce motion". Clicking a step scrolls to its stretch.
const PIN = 1800;
const n = STEPS.items.length;

const heading = (
  <div className="flex flex-col gap-4">
    <Eyebrow>{STEPS.eyebrow}</Eyebrow>
    <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
      {STEPS.title.map((l) => (
        <span key={l} className="block">
          {l}
        </span>
      ))}
    </h2>
  </div>
);

function Grid() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8">
      {heading}
      <ol className="mt-12 grid gap-4 sm:grid-cols-2">
        {STEPS.items.map((s, i) => (
          <li
            key={s.title}
            className="flex flex-col gap-3 rounded-3xl bg-[color:var(--c-bg-ffffff)] p-7"
          >
            <span className="text-[13px] font-semibold text-[color:var(--violet-500)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <b className="text-[20px]">{s.title}</b>
            <span className="text-[15px] leading-[1.7] whitespace-pre-line text-[color:var(--c-text-4a5272)]">
              {s.desc}
            </span>
            <Link
              href={s.link.href}
              className="text-[14px] font-semibold text-[color:var(--violet-500)] hover:underline"
            >
              {s.link.label} →
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function Steps() {
  const scenes = useScenes();
  const scene = useRef<HTMLDivElement>(null);
  const { px } = useScrollPx(scene, PIN);
  const active = Math.min(n - 1, Math.floor(clamp(px / PIN) * n));

  const goTo = (i: number) => {
    const el = scene.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + ((i + 0.5) / n) * PIN, behavior: "smooth" });
  };

  return (
    <section id="how" className="bg-[var(--canvas)]" aria-label={STEPS.eyebrow}>
      {!scenes ? (
        <Grid />
      ) : (
        <div ref={scene} style={{ height: `calc(100svh + ${PIN}px)` }}>
          <div className="sticky top-0 flex h-svh items-center">
            <div className="mx-auto grid w-full max-w-[1200px] items-center gap-14 px-8 pt-16 md:grid-cols-[1fr_1.1fr]">
              <div className="flex flex-col gap-8">
                {heading}
                <ol className="flex flex-col gap-1.5">
                  {STEPS.items.map((s, i) => (
                    <li key={s.title}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={i === active ? "step" : undefined}
                        className={`flex w-full items-center gap-4 rounded-2xl px-5 py-3.5 text-left transition-colors duration-300 ${i === active ? "bg-[color:var(--c-bg-ffffff)] shadow-[0_8px_30px_rgba(6,1,21,0.06)]" : "hover:bg-[color:var(--c-bg-ffffff)]/60"}`}
                      >
                        <span
                          className={`text-[13px] font-semibold transition-colors duration-300 ${i === active ? "text-[color:var(--violet-500)]" : "text-[color:var(--c-text-99a1b1)]"}`}
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-[17px] transition-colors duration-300 ${i === active ? "font-bold" : "text-[color:var(--c-text-7b8497)]"}`}
                        >
                          {s.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="relative h-[400px] overflow-hidden rounded-[28px] bg-[color:var(--c-bg-ffffff)] shadow-[0_20px_60px_rgba(6,1,21,0.08)]">
                {STEPS.items.map((s, i) => {
                  const on = i === active;
                  return (
                    <div
                      key={s.title}
                      aria-hidden={!on}
                      className={`absolute inset-0 flex flex-col justify-center gap-4 p-10 transition-all duration-500 ease-out ${on ? "translate-y-0 opacity-100 blur-0" : "pointer-events-none translate-y-5 opacity-0 blur-[8px]"}`}
                    >
                      <span className="text-[14px] font-semibold text-[color:var(--violet-500)]">
                        STEP {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="text-[32px] leading-[1.25] font-bold tracking-[-0.02em]">
                        {s.title}
                      </div>
                      <p className="text-[16px] leading-[1.8] whitespace-pre-line text-[color:var(--c-text-4a5272)]">
                        {s.desc}
                      </p>
                      <Link
                        href={s.link.href}
                        tabIndex={on ? undefined : -1}
                        className="text-[15px] font-semibold text-[color:var(--violet-500)] hover:underline"
                      >
                        {s.link.label} →
                      </Link>
                    </div>
                  );
                })}
                <div
                  className="absolute inset-x-10 bottom-8 flex gap-1.5"
                  aria-hidden
                >
                  {STEPS.items.map((s, i) => (
                    <span
                      key={s.title}
                      className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "bg-[color:var(--violet-500)]" : "bg-[var(--control-subtle)]"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
