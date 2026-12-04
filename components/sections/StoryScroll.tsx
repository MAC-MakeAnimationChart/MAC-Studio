"use client";

import { motion, useScroll, type MotionValue } from "motion/react";
import { useRange } from "@/lib/motion";
import { useRef } from "react";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Primitives";
import { DashboardMock } from "@/components/mock/Dashboard";
import { story } from "@/content/home";

/**
 * StoryScroll — 레퍼런스 2번째 섹션(고정 스크롤)
 * A 데이터 파일 카드가 세로선을 타고 올라감 → B 문제 카드 + 문장 → C 선이 한 점으로 모임 → D 'MAC' 소개 + 앱 화면
 * 진행도 p(0~1)는 섹션 스크롤에 묶여 있어요.
 */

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

function Funnel({ p, range, cy, tone }: { p: MotionValue<number>; range: [number, number, number, number]; cy: number; tone: "grey" | "violet" }) {
  const stub = tone === "violet" ? 28 : 40; // 메모 275: 보라 막대는 살짝 짧게
  const endY = cy * 1000 + stub;
  const draw = useRange(p, [range[0], range[1]], [0, 1]);
  // 메모 276: 짧은 막대는 선들이 한 점에 다 모인 뒤에 이어서 그려지고(따로 먼저 보이지 않게),
  // 파란 빛 띠는 모인 점에서 멈추지 않고 막대 끝까지 내려가요(빛 띠 가운데가 끝에서 멈춤)
  const stubDraw = useRange(p, [range[1], range[1] + 0.025], [0, 1]);
  const op = useRange(p, [range[0], range[0] + 0.01, range[2], range[3]], [0, 1, 1, 0]);
  const glowY1 = useRange(p, [range[0], range[2]], [-500, endY - 260]);
  const glowY2 = useRange(p, [range[0], range[2]], [0, endY + 240]);
  const xs = tone === "grey" ? [8, 20, 31, 40, 47, 53, 60, 69, 80, 92] : [2, 10, 18, 26, 33, 40, 46, 50, 54, 60, 67, 74, 82, 90, 98];
  return (
    <motion.svg style={{ opacity: op }} viewBox="0 0 1000 1000" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        {tone === "violet" && (
          // 점선 대신: 스크롤하는 만큼 보라·하늘 빛 띠가 선을 타고 위에서 아래로 내려가요(메모 104)
          <motion.linearGradient id="funnel-glow" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={glowY1} y2={glowY2}>
            <stop offset="0" stopColor="var(--color-violet-400)" stopOpacity="0" />
            <stop offset="0.45" stopColor="var(--color-violet-300)" />
            <stop offset="0.6" stopColor="var(--color-chart-3)" />
            <stop offset="1" stopColor="var(--color-violet-400)" stopOpacity="0" />
          </motion.linearGradient>
        )}
        <linearGradient id={`funnel-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone === "grey" ? "var(--color-grey-200)" : "var(--color-violet-100)"} stopOpacity="0.2" />
          <stop offset="1" stopColor={tone === "grey" ? "var(--color-grey-400)" : "var(--color-violet-500)"} />
        </linearGradient>
      </defs>
      {xs.map((x) => {
        const sx = x * 10;
        const d = `M${sx},0 C${sx},${cy * 520} 500,${cy * 520} 500,${cy * 1000}`;
        return (
          <g key={x}>
            <motion.path d={d} fill="none" stroke={`url(#funnel-${tone})`} strokeWidth={1} vectorEffect="non-scaling-stroke" style={{ pathLength: draw }} />
            {tone === "violet" && <motion.path d={d} fill="none" stroke="url(#funnel-glow)" strokeWidth={2} vectorEffect="non-scaling-stroke" style={{ opacity: draw }} />}
          </g>
        );
      })}
      {/* 메모 275: 보라 선이 모인 뒤 내려오는 짧은 막대 — 아래 'MAC으로 … 보세요'에 닿지 않게 아주 살짝 짧게(40 → 28) */}
      <motion.line x1="500" x2="500" y1={cy * 1000} y2={endY} stroke={tone === "grey" ? "var(--color-grey-400)" : "var(--color-violet-500)"} strokeWidth={1.5} vectorEffect="non-scaling-stroke" style={{ pathLength: stubDraw }} />
      {tone === "violet" && <motion.line x1="500" x2="500" y1={cy * 1000} y2={endY} stroke="url(#funnel-glow)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" style={{ pathLength: stubDraw }} />}
    </motion.svg>
  );
}

function FileCard({ f, i, p }: { f: (typeof story.files)[number]; i: number; p: MotionValue<number> }) {
  const cfg = FILES[i];
  const y = useRange(p, [0, 0.27], [`${cfg.y}vh`, `${cfg.y - 150 * cfg.speed}vh`]);
  const op = useRange(p, [0, 0.21, 0.26], [1, 1, 0]);
  return (
    <motion.div style={{ left: `${cfg.x}%`, y, opacity: op }} className="absolute top-0 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-sm border border-border-default bg-bg-primary px-2.5 py-1.5 text-caption">
        <Icon name="table" size={16} className="text-icon-strong" />
        <span className="text-text-primary">{f.name}</span>
        <span aria-hidden className="h-3 w-px bg-border-default" />
        <span className="tabular-nums text-text-secondary">{f.meta}</span>
      </div>
    </motion.div>
  );
}

function ProblemCard({ c, i, p }: { c: (typeof story.problems)[number]; i: number; p: MotionValue<number> }) {
  const pos = PROBLEMS[i];
  const s = 0.32 + i * 0.022;
  const op = useRange(p, [s, s + 0.05, 0.51, 0.56], [0, 1, 1, 0]);
  const y = useRange(p, [s, 0.56], [60, -70 - i * 8]);
  const flow = useRange(p, [s + 0.02, 0.54], ["-40%", "100%"]);
  return (
    <motion.div style={{ ...pos, opacity: op, y }} className="absolute w-card-sm">
      {/* 메모 117: 카드 둘레 점선 틀·모서리 점은 뺐어요(메모 96에서 넣었던 것) */}
      <div className="relative rounded-sm border border-border-default bg-bg-primary p-3">
        <div className="flex items-center justify-between">
          <span className="text-caption text-text-secondary">{c.app}</span>
          <Chip tone="warning">{c.badge}</Chip>
        </div>
        <p className="mt-2 text-label-md text-text-primary">{c.title}</p>
        <p className="mt-0.5 text-body-sm text-text-secondary">{c.meta}</p>
      </div>
      {/* 카드 아래 선: 스크롤하면 보라 빛이 선을 타고 아래로 내려가요(메모 104) */}
      <span aria-hidden className="absolute left-1/2 top-full h-[60vh] w-px overflow-hidden bg-grey-200">
        <motion.span className="absolute inset-x-0 h-[40%] bg-gradient-to-b from-transparent via-violet-400 to-transparent" style={{ top: flow }} />
      </span>
    </motion.div>
  );
}

function StickyStory({ p }: { p: MotionValue<number> }) {
  // A
  const aOp = useRange(p, [0.17, 0.24], [1, 0]);
  const aY = useRange(p, [0.17, 0.24], [0, -80]);
  const strongOp = useRange(p, [0.02, 0.12], [0, 1]);
  const linesOp = useRange(p, [0, 0.2, 0.27], [1, 1, 0]);
  // B
  const b1Op = useRange(p, [0.27, 0.31, 0.52, 0.57], [0, 1, 1, 0]);
  const b2Op = useRange(p, [0.33, 0.38, 0.52, 0.57], [0, 1, 1, 0]);
  const bY = useRange(p, [0.27, 0.33, 0.52, 0.57], [24, 0, 0, -70]);
  // C·D
  const introOp = useRange(p, [0.63, 0.68], [0, 1]);
  // pageloop: 'Introducing [화면] Pageloop' — 글자는 위로 올라가지 않고 화면(대시보드) 세로 가운데 양옆에 남아요(메모 105·106)
  const introY = useRange(p, [0.63, 0.68], [16, 0]);
  const introTop = "56%";
  const leftX = useRange(p, [0.74, 0.85], ["0vw", "-33vw"]);
  const rightX = useRange(p, [0.74, 0.85], ["0vw", "33vw"]);
  const symOp = useRange(p, [0.73, 0.77], [1, 0]);
  const symW = useRange(p, [0.73, 0.78], [40, 0]);
  const introFade = useRange(p, [0.85, 0.9], [1, 0]); // 메모 68·103: 끝 흰 구간을 줄여요
  const dashY = useRange(p, [0.73, 0.86], ["72vh", "0vh"]);
  const dashScale = useRange(p, [0.73, 0.84, 0.85, 0.9], [0.9, 1, 1, 0.5]);
  const dashOp = useRange(p, [0.73, 0.77, 0.85, 0.9], [0, 1, 1, 0]);

  return (
    <div className="sticky top-0 h-svh overflow-hidden bg-bg-primary">
      {/* A: 세로선 + 데이터 파일 카드 */}
      <motion.div style={{ opacity: linesOp }} aria-hidden className="absolute inset-0">
        {FILES.map((f) => (
          <span key={f.x} className="absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-grey-200 to-transparent" style={{ left: `${f.x}%` }} />
        ))}
      </motion.div>
      <div aria-hidden className="absolute inset-0">
        {story.files.map((f, i) => (
          <FileCard key={f.name} f={f} i={i} p={p} />
        ))}
      </div>
      <motion.h2 style={{ opacity: aOp, y: aY }} className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-display-lg">
        <span className="text-grey-400">{story.first.muted} </span>
        <span className="relative inline-block">
          <span className="text-grey-200">{story.first.strong}</span>
          <motion.span style={{ opacity: strongOp }} className="absolute inset-0 text-text-primary">
            {story.first.strong}
          </motion.span>
        </span>
      </motion.h2>

      {/* B: 위에서 모이는 회색 선 + 문제 카드 */}
      <Funnel p={p} range={[0.22, 0.31, 0.5, 0.56]} cy={0.36} tone="grey" />
      <div aria-hidden className="absolute inset-0">
        {story.problems.map((c, i) => (
          <ProblemCard key={c.title} c={c} i={i} p={p} />
        ))}
      </div>
      <motion.h2 style={{ y: bY }} className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-display-lg">
        <motion.span style={{ opacity: b1Op }} className="block text-grey-400">
          {story.second.line1}
        </motion.span>
        <motion.span style={{ opacity: b2Op }} className="block text-text-primary">
          {story.second.line2}
        </motion.span>
      </motion.h2>

      {/* C: 바이올렛 선이 한 점으로 */}
      <Funnel p={p} range={[0.56, 0.66, 0.72, 0.78]} cy={0.5} tone="violet" />

      {/* D: 소개 + 앱 화면 */}
      <motion.div style={{ opacity: introOp, y: introY, top: introTop }} className="absolute inset-x-0 -translate-y-1/2">
        <motion.p style={{ opacity: introFade }} className="flex items-center justify-center text-display-lg text-text-primary">
          <motion.span style={{ x: leftX }}>{story.introLeft}</motion.span>
          <motion.span style={{ opacity: symOp, width: symW }} className="mx-3 inline-flex overflow-hidden">
            <Logo variant="symbol" className="h-8 w-10 shrink-0" />
          </motion.span>
          <motion.span style={{ x: rightX }} className="text-violet-500">
            {story.introRight}
          </motion.span>
        </motion.p>
      </motion.div>
      <motion.div style={{ y: dashY, scale: dashScale, opacity: dashOp }} className="absolute left-1/2 top-[56%] w-[min(760px,56vw)] -translate-x-1/2 -translate-y-1/2">
        <DashboardMock />
      </motion.div>
    </div>
  );
}

/** 모바일·좁은 화면: 같은 내용을 쌓아서 보여 줘요 */
function StaticStory() {
  return (
    <div className="container-layout flex flex-col gap-12 py-24">
      <h2 className="text-display-lg">
        <span className="text-grey-400">{story.first.muted} </span>
        {story.first.strong}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {story.files.slice(0, 5).map((f) => (
          <li key={f.name} className="flex items-center gap-2 rounded-sm border border-border-default bg-bg-primary px-2.5 py-1.5 text-caption">
            <Icon name="table" size={16} className="text-icon-strong" />
            {f.name}
            <span aria-hidden className="h-3 w-px bg-border-default" />
            <span className="tabular-nums text-text-secondary">{f.meta}</span>
          </li>
        ))}
      </ul>
      <h2 className="text-display-lg">
        <span className="block text-grey-400">{story.second.line1}</span>
        <span className="block">{story.second.line2}</span>
      </h2>
      <div className="grid gap-3">
        {story.problems.slice(0, 3).map((c) => (
          <div key={c.title} className="rounded-sm border border-border-default p-3">
            <div className="flex items-center justify-between">
              <span className="text-caption text-text-secondary">{c.app}</span>
              <Chip tone="warning">{c.badge}</Chip>
            </div>
            <p className="mt-2 text-label-md">{c.title}</p>
            <p className="text-body-sm text-text-secondary">{c.meta}</p>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap items-center gap-3 text-display-lg">
        {story.introLeft} <Logo variant="symbol" className="h-8 w-10" /> <span className="text-violet-500">{story.introRight}</span>
      </p>
      <DashboardMock />
    </div>
  );
}

export function StoryScroll() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section ref={ref} data-section="StoryScroll" data-header="light" aria-label="MAC을 만든 이유" className="relative bg-bg-primary md:-mt-(--hero-overlap) md:h-(--scroll-story)">
      <div className="hidden md:block md:h-full">
        <StickyStory p={scrollYProgress} />
      </div>
      <div className="md:hidden">
        <StaticStory />
      </div>
    </section>
  );
}
