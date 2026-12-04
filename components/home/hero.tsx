"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HeroDemo } from "@/components/hero-demo";
import { HERO } from "@/lib/home-content";
import { easeIO, lerp, seg, useScenes, useScrollPx } from "@/lib/use-scroll";

// Scroll distances (px) of the pinned hero. The violet stage opens from behind the window, the first
// title leaves and the tagline arrives, the window scrolls up and fades, then the violet lifts off.
const PX = {
  expand: 520,
  titleOut: [260, 520],
  textIn: [380, 900],
  uiScroll: [900, 1300],
  textOut: [1050, 1300],
  uiOut: [1350, 1650],
  wipe: [1500, 1900],
  pin: 1900,
} as const;
const WIN_W = 1040;

export const btnPrimary =
  "inline-flex items-center justify-center rounded-full bg-[image:var(--gradient-brand)] px-7 py-3.5 text-[16px] font-semibold text-white transition hover:opacity-90";
const btnWhite =
  "inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-[16px] font-semibold text-[#060115] transition hover:opacity-90";
const btnGlass =
  "inline-flex items-center justify-center rounded-full bg-white/20 px-7 py-3.5 text-[16px] font-semibold text-white transition hover:bg-white/30";
const btnSubtle =
  "inline-flex items-center justify-center rounded-full bg-[var(--control-subtle)] px-7 py-3.5 text-[16px] font-semibold text-[color:var(--c-text-0c1b4c)] transition hover:opacity-80";

function useRotation(n: number) {
  const [state, setState] = useState<{ i: number; prev: number | null }>({
    i: 0,
    prev: null,
  });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setState((s) => ({ i: (s.i + 1) % n, prev: s.i })),
      2600,
    );
    return () => clearInterval(id);
  }, [n]);
  return state;
}

function RotatingWord({
  i,
  prev,
  tone,
}: {
  i: number;
  prev: number | null;
  tone: "dark" | "light";
}) {
  const words = HERO.rotating;
  const [w, setW] = useState<number | undefined>(undefined);
  const measure = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = measure.current;
    if (!el) return;
    const update = () => setW(el.getBoundingClientRect().width);
    update();
    document.fonts?.ready.then(update);
  }, [i]);
  const color =
    tone === "dark" ? "text-[color:var(--violet-500)]" : "text-white";
  const letters = (word: string, cls: string, base: number, step: number) =>
    Array.from(word).map((ch, k) => (
      <span
        key={k}
        className={`${cls} inline-block`}
        style={{ animationDelay: `${base + k * step}ms` }}
      >
        {ch === " " ? " " : ch}
      </span>
    ));
  return (
    <span
      className="relative inline-block align-baseline whitespace-nowrap transition-[width] duration-500 ease-[var(--ease-out-soft)]"
      style={{ width: w }}
    >
      {/* width probe: the word comes from data-t via CSS, so the page text holds it only once */}
      <span
        ref={measure}
        data-t={words[i]}
        className="invisible absolute top-0 left-0 whitespace-nowrap before:content-[attr(data-t)]"
        aria-hidden
      />
      {prev !== null && (
        <span
          key={`p${prev}-${i}`}
          className={`absolute top-0 left-0 whitespace-nowrap ${color}`}
          aria-hidden
        >
          {letters(words[prev], "hero-letter-out", 0, 45)}
        </span>
      )}
      <span
        key={`c${i}`}
        className={`relative whitespace-nowrap ${color}`}
        aria-hidden
      >
        {letters(words[i], prev === null ? "" : "hero-letter-in", 120, 55)}
      </span>
    </span>
  );
}

const display =
  "text-center text-[34px] leading-[1.28] font-bold tracking-[-0.02em] sm:text-[48px] lg:text-[56px]";

function Title({
  tone,
  rot,
  as: As = "h1",
}: {
  tone: "dark" | "light";
  rot: { i: number; prev: number | null };
  as?: "h1" | "p";
}) {
  return (
    <As
      className={`${display} ${tone === "dark" ? "text-[color:var(--c-text-0c1b4c)]" : "text-white"}`}
    >
      <span className="block">
        <span
          className="hero-rise inline-block"
          style={{ animationDelay: "150ms" }}
        >
          <RotatingWord i={rot.i} prev={rot.prev} tone={tone} />
        </span>
        <span
          className="hero-rise inline-block"
          style={{ animationDelay: "250ms" }}
        >
          {HERO.titleAfter}
        </span>
      </span>
      <span className="block">
        <span
          className="hero-rise inline-block"
          style={{ animationDelay: "350ms" }}
        >
          {HERO.titleLine2}
        </span>
      </span>
    </As>
  );
}

function StaticHero({ rot }: { rot: { i: number; prev: number | null } }) {
  return (
    <section className="mx-auto max-w-[1200px] px-5 pt-14 pb-16 sm:px-8 sm:pt-20">
      <Title tone="dark" rot={rot} />
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/studio" className={btnPrimary}>
          무료로 시작하기
        </Link>
        <Link href="/#charts" className={btnSubtle}>
          전체 차트 보기
        </Link>
      </div>
      <div className="mt-14">
        <HeroDemo />
      </div>
    </section>
  );
}

export function Hero() {
  const scenes = useScenes();
  const rot = useRotation(HERO.rotating.length);
  const sec = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { px, vh } = useScrollPx(sec, PX.pin);
  const [box, setBox] = useState({ top: 330, extra: 88, winH: 560, vw: 1440 });

  useLayoutEffect(() => {
    if (!scenes) return;
    const measure = () => {
      const t = titleRef.current;
      const s2 = secondRef.current;
      const w = winRef.current;
      const stage = stageRef.current;
      if (!t || !stage || !w) return;
      setBox({
        top:
          t.getBoundingClientRect().bottom -
          stage.getBoundingClientRect().top +
          56,
        extra: s2 ? Math.max(0, s2.offsetHeight - t.offsetHeight) : 88,
        winH: w.offsetHeight,
        vw: stage.getBoundingClientRect().width,
      });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [scenes]);

  if (!scenes) return <StaticHero rot={rot} />;

  const header = 64;
  const scale = Math.min(1, (box.vw * 0.86) / WIN_W);
  const winW = WIN_W * scale;
  const winLeft = (box.vw - winW) / 2;
  const winH = box.winH * scale;

  const tIn = seg(px, ...PX.textIn);
  const inE = 1 - (1 - tIn) * (1 - tIn);
  const topBase = box.top + box.extra * inE;
  const scrollBy =
    Math.max(0, topBase - Math.max(header + 24, vh - 48 - winH)) *
    seg(px, ...PX.uiScroll);
  const winTop = topBase - scrollBy + easeIO(seg(px, ...PX.uiOut)) * vh * 0.4;
  const winOp = 1 - seg(px, PX.uiOut[0] + 60, PX.uiOut[1]);

  // violet stage: starts just behind the window, opens to the full screen, then lifts off upward
  const e = seg(px, 0, PX.expand);
  const wipe = easeIO(seg(px, ...PX.wipe)) * vh;
  const r0 = 14 * scale;
  const top = Math.max(lerp(box.top + 2, 0, e), wipe);
  const side = lerp(winLeft + 2, 0, e);
  const bottom = lerp(Math.max(vh - (box.top + winH) + 2, -r0), 0, e);
  const clip = `inset(${top}px ${side}px ${bottom}px round ${lerp(r0, 0, e)}px)`;

  const o1 = seg(px, ...PX.titleOut);
  const tOut = seg(px, ...PX.textOut);
  const o2 = inE * (1 - tOut);
  const y2 = 24 * (1 - tIn) * (1 - tIn) - scrollBy;
  const titleOp = 1 - seg(px, PX.expand, PX.expand + 120);
  const pad = { paddingTop: "calc(var(--header-h) + 96px)" };

  return (
    <section
      ref={sec}
      className="relative z-10"
      style={{ height: `calc(100svh + ${PX.pin}px)` }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-svh overflow-hidden bg-[color:var(--c-bg-ffffff)]"
      >
        <div
          className="absolute inset-x-0 top-0 px-8"
          style={{ ...pad, opacity: titleOp }}
        >
          <div ref={titleRef} className="mx-auto w-fit">
            <Title tone="dark" rot={rot} />
          </div>
        </div>

        <div
          className="hero-sky absolute inset-0 overflow-hidden"
          style={{ clipPath: clip, WebkitClipPath: clip }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 px-8"
            style={{
              ...pad,
              opacity: 1 - o1,
              transform: `translateY(${-24 * o1}px)`,
            }}
          >
            <div className="mx-auto w-fit">
              <Title tone="light" rot={rot} as="p" />
            </div>
          </div>
          <div
            className="absolute inset-x-0 top-0 px-8"
            style={{
              ...pad,
              opacity: o2,
              transform: `translateY(${y2}px)`,
              pointerEvents: o2 > 0.5 ? "auto" : "none",
            }}
            aria-hidden={o2 < 0.5}
          >
            <div ref={secondRef} className="mx-auto w-fit text-center">
              <p className={`${display} text-white`}>
                {HERO.second.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  href="/studio"
                  className={btnWhite}
                  tabIndex={o2 > 0.5 ? undefined : -1}
                >
                  무료로 시작하기
                </Link>
                <Link
                  href="/#charts"
                  className={btnGlass}
                  tabIndex={o2 > 0.5 ? undefined : -1}
                >
                  전체 차트 보기
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div
          ref={winRef}
          className="pointer-events-none absolute top-0 left-0 origin-top-left"
          style={{
            width: WIN_W,
            transform: `translate3d(${winLeft}px, ${winTop}px, 0) scale(${scale})`,
            opacity: winOp,
            visibility: winOp > 0 ? "visible" : "hidden",
          }}
        >
          <div className="rounded-[18px] border border-[color:var(--c-border-e3e6f0)] bg-[color:var(--c-bg-ffffff)] p-2 shadow-[0_30px_80px_rgba(6,1,21,0.28)]">
            <HeroDemo variant="window" />
          </div>
        </div>
      </div>
    </section>
  );
}
