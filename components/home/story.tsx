"use client";

import { useRef } from "react";
import { Table2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { STORY } from "@/lib/home-content";
import { clamp, lerp, seg, useScenes, useScrollPx } from "@/lib/use-scroll";

// A pinned story told by scrolling (design handoff StoryScroll, without an animation library):
// A) data files drift up along thin lines  B) trouble cards float by  C) the lines meet in one point
// D) "차트는 MAC으로" and a small dataset window. p is the scroll progress 0..1 of the pinned area.
const PIN = 3600;
const FILES = [
  { x: 10, y: 34, speed: 1.0 },
  { x: 24, y: 96, speed: 1.25 },
  { x: 36, y: 150, speed: 1.1 },
  { x: 66, y: 22, speed: 0.95 },
  { x: 57, y: 84, speed: 1.2 },
  { x: 78, y: 128, speed: 1.05 },
  { x: 46, y: 196, speed: 1.3 },
  { x: 86, y: 62, speed: 1.15 },
];
const PROBLEMS = [
  { left: "6%", top: "20%" },
  { left: "39%", top: "9%" },
  { right: "6%", top: "24%" },
  { left: "12%", top: "68%" },
  { right: "10%", top: "70%" },
] as const;

// a range [a,b] -> 0..1 ; fade in at a..a+f, out at c..d
const fade = (p: number, a: number, b: number, c: number, d: number) =>
  Math.min(seg(p, a, b), 1 - seg(p, c, d));

function Chip({ file }: { file: (typeof STORY.files)[number] }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[color:var(--c-border-e3e6f0)] bg-[color:var(--c-bg-ffffff)] px-2.5 py-1.5 text-[12px] whitespace-nowrap">
      <Table2
        size={16}
        className="text-[color:var(--c-text-7b8497)]"
        aria-hidden
      />
      <span>{file.name}</span>
      <span
        aria-hidden
        className="h-3 w-px bg-[color:var(--c-border-e3e6f0)]"
      />
      <span className="text-[color:var(--c-text-7b8497)] tabular-nums">
        {file.meta}
      </span>
    </div>
  );
}

function ProblemCard({ c }: { c: (typeof STORY.problems)[number] }) {
  return (
    <div className="w-[240px] rounded-lg border border-[color:var(--c-border-e3e6f0)] bg-[color:var(--c-bg-ffffff)] p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-[color:var(--c-text-7b8497)]">
          {c.app}
        </span>
        <span className="rounded-full bg-[#fff3e0] px-2 py-0.5 text-[11px] font-semibold text-[#b45309]">
          {c.badge}
        </span>
      </div>
      <p className="mt-2 text-[14px] font-semibold">{c.title}</p>
      <p className="mt-0.5 text-[13px] text-[color:var(--c-text-7b8497)]">
        {c.meta}
      </p>
    </div>
  );
}

function DatasetWindow() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[color:var(--c-border-e3e6f0)] bg-[color:var(--c-bg-ffffff)] shadow-[0_24px_60px_rgba(6,1,21,0.14)]">
      <div className="flex items-center justify-between border-b border-[color:var(--c-border-e3e6f0)] px-5 py-3.5 text-[14px] font-semibold">
        내 데이터셋
        <span className="rounded-full bg-[var(--control-subtle)] px-2.5 py-0.5 text-[12px] font-medium text-[color:var(--c-text-7b8497)]">
          {STORY.datasets.length}개
        </span>
      </div>
      <ul className="divide-y divide-[color:var(--c-border-e3e6f0)] text-[13px]">
        {STORY.datasets.map((d) => (
          <li
            key={d.file}
            className="grid grid-cols-[1.6fr_1fr_1fr_0.8fr] items-center gap-3 px-5 py-3"
          >
            <span className="truncate font-medium">{d.file}</span>
            <span className="text-[color:var(--c-text-7b8497)] tabular-nums">
              {d.size}
            </span>
            <span>{d.charts}</span>
            <span className="text-right text-[color:var(--c-text-7b8497)]">
              {d.when}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// thin lines from the top edge that bend into one point; drawn with the scroll
function Funnel({
  draw,
  op,
  cy,
  violet,
}: {
  draw: number;
  op: number;
  cy: number;
  violet: boolean;
}) {
  const xs = violet
    ? [2, 10, 18, 26, 33, 40, 46, 50, 54, 60, 67, 74, 82, 90, 98]
    : [8, 20, 31, 40, 47, 53, 60, 69, 80, 92];
  const stroke = violet ? "var(--violet-400)" : "var(--c-border-b9bfd3)";
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: op }}
      aria-hidden
    >
      {xs.map((x) => (
        <path
          key={x}
          d={`M${x * 10},0 C${x * 10},${cy * 520} 500,${cy * 520} 500,${cy * 1000}`}
          fill="none"
          stroke={stroke}
          strokeWidth={violet ? 1.5 : 1}
          vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
        />
      ))}
    </svg>
  );
}

function Scenes({ p }: { p: number }) {
  const aOp = 1 - seg(p, 0.17, 0.24);
  const aY = lerp(0, -80, seg(p, 0.17, 0.24));
  const strongOp = seg(p, 0.02, 0.12);
  const linesOp = 1 - seg(p, 0.2, 0.27);
  const bY = lerp(24, 0, seg(p, 0.27, 0.33)) + lerp(0, -70, seg(p, 0.52, 0.57));
  const b1 = fade(p, 0.27, 0.31, 0.52, 0.57);
  const b2 = fade(p, 0.33, 0.38, 0.52, 0.57);
  const introOp = seg(p, 0.63, 0.68);
  const introFade = 1 - seg(p, 0.85, 0.9);
  const spread = seg(p, 0.74, 0.85);
  const symOp = 1 - seg(p, 0.73, 0.77);
  const dashY = lerp(72, 0, seg(p, 0.73, 0.86));
  const dashScale =
    p < 0.85
      ? lerp(0.9, 1, seg(p, 0.73, 0.84))
      : lerp(1, 0.5, seg(p, 0.85, 0.9));
  const dashOp = Math.min(seg(p, 0.73, 0.77), 1 - seg(p, 0.85, 0.9));
  const h2 =
    "absolute inset-x-0 top-1/2 px-6 text-center text-[40px] leading-[1.28] font-bold tracking-[-0.02em] lg:text-[56px]";

  return (
    <div className="sticky top-0 h-svh overflow-hidden bg-[color:var(--c-bg-ffffff)]">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ opacity: linesOp }}
      >
        {FILES.map((f) => (
          <span
            key={f.x}
            className="absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-[color:var(--c-border-b9bfd3)] to-transparent"
            style={{ left: `${f.x}%` }}
          />
        ))}
        {STORY.files.map((f, i) => {
          const cfg = FILES[i];
          const y = lerp(cfg.y, cfg.y - 150 * cfg.speed, seg(p, 0, 0.27));
          const op = 1 - seg(p, 0.21, 0.26);
          return (
            <div
              key={f.name}
              className="absolute top-0"
              style={{
                left: `${cfg.x}%`,
                transform: `translate(-50%, ${y}vh)`,
                opacity: op,
              }}
            >
              <Chip file={f} />
            </div>
          );
        })}
      </div>
      <h2
        className={h2}
        style={{ opacity: aOp, transform: `translateY(calc(-50% + ${aY}px))` }}
      >
        <span className="text-[color:var(--c-text-99a1b1)]">
          {STORY.first.muted}{" "}
        </span>
        <span className="relative inline-block">
          <span className="text-[color:var(--c-border-b9bfd3)]">
            {STORY.first.strong}
          </span>
          <span
            className="absolute inset-0 text-[color:var(--c-text-0c1b4c)]"
            style={{ opacity: strongOp }}
          >
            {STORY.first.strong}
          </span>
        </span>
      </h2>

      <Funnel
        draw={seg(p, 0.22, 0.31)}
        op={fade(p, 0.22, 0.23, 0.5, 0.56)}
        cy={0.36}
        violet={false}
      />
      <div aria-hidden className="absolute inset-0">
        {STORY.problems.map((c, i) => {
          const s = 0.32 + i * 0.022;
          const op = fade(p, s, s + 0.05, 0.51, 0.56);
          const y = lerp(60, -70 - i * 8, seg(p, s, 0.56));
          return (
            <div
              key={c.title}
              className="absolute"
              style={{
                ...PROBLEMS[i],
                opacity: op,
                transform: `translateY(${y}px)`,
              }}
            >
              <ProblemCard c={c} />
            </div>
          );
        })}
      </div>
      <h2
        className={h2}
        style={{ transform: `translateY(calc(-50% + ${bY}px))` }}
      >
        <span
          className="block text-[color:var(--c-text-99a1b1)]"
          style={{ opacity: b1 }}
        >
          {STORY.second.line1}
        </span>
        <span className="block" style={{ opacity: b2 }}>
          {STORY.second.line2}
        </span>
      </h2>

      <Funnel
        draw={seg(p, 0.56, 0.66)}
        op={fade(p, 0.56, 0.57, 0.72, 0.78)}
        cy={0.5}
        violet
      />

      <div
        className="absolute inset-x-0 top-[56%] -translate-y-1/2"
        style={{ opacity: introOp * introFade }}
      >
        <p className="flex items-center justify-center text-[36px] font-bold tracking-[-0.02em] lg:text-[52px]">
          <span style={{ transform: `translateX(${-33 * spread}vw)` }}>
            {STORY.introLeft}
          </span>
          <span
            className="mx-3 inline-flex overflow-hidden"
            style={{ opacity: symOp, width: lerp(44, 0, seg(p, 0.73, 0.78)) }}
          >
            <Logo variant="symbol" className="h-9 w-11 shrink-0" />
          </span>
          <span
            className="text-[color:var(--violet-500)]"
            style={{ transform: `translateX(${33 * spread}vw)` }}
          >
            {STORY.introRight}
          </span>
        </p>
      </div>
      <div
        className="absolute top-[56%] left-1/2 w-[min(760px,56vw)]"
        style={{
          opacity: dashOp,
          transform: `translate(-50%, calc(-50% + ${dashY}vh)) scale(${dashScale})`,
        }}
      >
        <DatasetWindow />
      </div>
    </div>
  );
}

// phones and "reduce motion": the same story, stacked
function StackedStory() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 py-20 sm:px-8">
      <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em]">
        <span className="text-[color:var(--c-text-99a1b1)]">
          {STORY.first.muted}{" "}
        </span>
        {STORY.first.strong}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {STORY.files.slice(0, 5).map((f) => (
          <li key={f.name}>
            <Chip file={f} />
          </li>
        ))}
      </ul>
      <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em]">
        <span className="block text-[color:var(--c-text-99a1b1)]">
          {STORY.second.line1}
        </span>
        <span className="block">{STORY.second.line2}</span>
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {STORY.problems.slice(0, 3).map((c) => (
          <ProblemCard key={c.title} c={c} />
        ))}
      </div>
      <p className="flex flex-wrap items-center gap-3 text-[32px] font-bold tracking-[-0.02em]">
        {STORY.introLeft} <Logo variant="symbol" className="h-8 w-10" />
        <span className="text-[color:var(--violet-500)]">
          {STORY.introRight}
        </span>
      </p>
      <DatasetWindow />
    </div>
  );
}

export function Story() {
  const scenes = useScenes();
  const sec = useRef<HTMLElement>(null);
  const { px } = useScrollPx(sec, PIN);
  return (
    <section
      ref={sec}
      aria-label="MAC을 만든 이유"
      className="relative bg-[color:var(--c-bg-ffffff)]"
      style={scenes ? { height: `calc(100svh + ${PIN}px)` } : undefined}
    >
      {scenes ? <Scenes p={clamp(px / PIN)} /> : <StackedStory />}
    </section>
  );
}
