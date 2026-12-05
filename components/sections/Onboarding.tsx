"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";
import { FinishUI, PickUI, ReviewUI, UploadUI } from "@/components/mock/FeatureUIs";
import { Eyebrow } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { onboarding } from "@/content/home";

/**
 * Onboarding — 왼쪽 고정 화면 + 오른쪽 4단계.
 * 지금 단계가 바뀌면 그 화면이 처음부터 재생돼요(PLAY ms 동안 t 0 → 1). 움직임 줄이기면 마지막 장면만 보여요.
 * 화면은 판·카드·테두리 없이 화면 자체를 크게 보여 줘요.
 */
const STEPS = [UploadUI, ReviewUI, PickUI, FinishUI];
const PLAY = [3600, 3200, 3000, 4200];

function usePlay(active: number) {
  const [t, setT] = useState(1);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    // 움직임 줄이기: 재생하지 않고 다 그려진 화면(t = 1)을 보여요(아래 return)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const dur = PLAY[active] ?? 3200;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      setT(k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the reset to 0 has to land in the same frame the published animation restarts in (docs/FRONTEND_HANDOFF.md)
    setT(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return reduce ? 1 : t;
}

export function Onboarding() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const t = usePlay(active);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section data-section="Onboarding" data-header="light" className="bg-bg-primary py-(--section-y)">
      <div className="container-layout">
        <Eyebrow>{onboarding.eyebrow}</Eyebrow>
        <Reveal as="h2" delay={80} className="mt-5 text-display-lg text-text-primary">
          {onboarding.title.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </Reveal>

        <div className="mt-16 grid gap-12 md:grid-cols-[1.15fr_1fr]">
          <div className="hidden md:block">
            <div className="sticky top-[calc(var(--header-h)+12vh)] flex h-[64svh] items-center justify-center">
              {STEPS.map((UI, k) => (
                <div
                  key={k}
                  className="absolute inset-x-0 flex items-center justify-center transition-[opacity,transform] duration-500 ease-[var(--ease-out-soft)]"
                  style={{ opacity: k === active ? 1 : 0, transform: `translateY(${k === active ? 0 : k < active ? -24 : 24}px)` }}
                  aria-hidden={k !== active}
                >
                  <div className="w-full max-w-measure-md" style={{ zoom: 1.15 }}>
                    <UI t={k === active ? t : 1} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ol className="flex flex-col">
            {onboarding.steps.map((s, k) => (
              <li
                key={s.n}
                ref={(el) => {
                  refs.current[k] = el;
                }}
                data-i={k}
                className={`flex min-h-[56vh] flex-col justify-center py-10 transition-opacity duration-500 md:pl-8 ${k === active ? "opacity-100" : "md:opacity-40"}`}
              >
                <span className="inline-flex h-7 w-fit min-w-7 items-center justify-center rounded-pill bg-bg-brand-subtle px-2 text-caption font-semibold tabular-nums text-text-brand">
                  {s.n}
                </span>
                <h3 className="mt-4 text-title-xl text-text-primary">{s.title}</h3>
                <p className="mt-4 max-w-measure-sm whitespace-pre-line text-body-lg text-text-secondary">{s.desc}</p>
                <Link href={s.link.href} className="mt-5 w-fit text-body-sm font-semibold text-text-primary hover:text-text-brand">
                  {s.link.label}
                </Link>
                {/* 좁은 화면: 단계 아래에 화면 */}
                <div className="mt-8 md:hidden">
                  {(() => {
                    const UI = STEPS[k];
                    return <UI t={1} />;
                  })()}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
