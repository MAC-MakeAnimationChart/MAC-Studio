"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { GlassPie, glassPieAnchor, useLocalClock } from "@/components/ui/GlassPie";
import { IsoBlock, type IsoCol } from "@/components/ui/IsoBlock";
import { Icon } from "@/components/ui/Icon";
import { Eyebrow, SectionTitle } from "@/components/ui/Primitives";
import { privacy } from "@/content/home";

/**
 * 개인정보 섹션의 3D 차트 — 유리 막대(왼쪽 판)와 유리 원형 차트(오른쪽 판). 판에는 차트만 둬요(메모 64).
 * 질감·움직임: 핀 290271138499912734 카카오모빌리티 NEMO 2023 인트로 — 반투명 유리 블록이 차례로 쌓이고 모여요.
 */

// 막대 두 줄(앞·뒤). 처음 보이면 0.1초 간격으로 차오르고, 3초마다 다른 값으로 바뀌어요.
const BARS_A = [1.2, 2.1, 1.6, 2.9, 0.7, 1.3, 1.0, 1.9];
const BARS_B = [1.8, 1.4, 2.4, 2.2, 1.1, 0.8, 1.6, 1.3];
const easeOutBack = (x: number) => {
  const c = 1.5;
  return x <= 0 ? 0 : x >= 1 ? 1 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

function GlassBars({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { t, reduce } = useLocalClock(ref);
  const cycle = reduce ? 0 : Math.max(0, t - 2.2);
  const n = Math.floor(cycle / 3);
  const m = easeIO(Math.min(1, (cycle % 3) / 0.8));
  const from = n % 2 === 0 ? BARS_A : BARS_B;
  const to = n % 2 === 0 ? BARS_B : BARS_A;
  const cols: IsoCol[] = BARS_A.map((_, i) => {
    const grow = reduce ? 1 : easeOutBack((t - i * 0.1) / 0.9);
    const hgt = cycle > 0 ? lerp(from[i], to[i], m) : BARS_A[i];
    return [i % 4, i < 4 ? 0 : 1, Math.max(0.04, hgt * grow)] as const;
  });
  return (
    <div ref={ref} className={className}>
      <IsoBlock shape={cols} unit={34} shadow={false} glass className="w-full" />
    </div>
  );
}

// 원형 차트(오른쪽 판에 놓였다가 화면 가운데로 꺼내져요)
const PIE = {
  slices: [
    { v: 38, c: "violet-500" },
    { v: 24, c: "violet-300" },
    { v: 18, c: "violet-700" },
    { v: 12, c: "violet-200" },
    { v: 8, c: "violet-400" },
  ],
  r: 100,
  k: 0.5, // 판 바닥 격자와 같은 30° 아이소메트릭
  depth: 30,
};
const PIE_BOX = glassPieAnchor(PIE);

/** 아이소메트릭 격자 바닥 */
const ISO_GRID =
  "bg-bg-secondary bg-[repeating-linear-gradient(30deg,var(--color-grey-200)_0_1px,transparent_1px_32px),repeating-linear-gradient(150deg,var(--color-grey-200)_0_1px,transparent_1px_32px)]";

function easeIO(x: number) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function Text() {
  return (
    <div>
      <Eyebrow>{privacy.eyebrow}</Eyebrow>
      <SectionTitle lines={privacy.title} className="mt-5" />
      <ul className="mt-12 flex flex-col gap-8">
        {privacy.items.map((it) => (
          <li key={it.title}>
            <p className="flex items-center gap-2 text-title-sm text-text-primary">
              <Icon name={it.icon} size={20} className="text-icon-strong" />
              {it.title}
            </p>
            <p className="mt-2 max-w-measure-sm whitespace-pre-line text-body-md text-text-secondary">{it.desc}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panels({ pieSlot }: { pieSlot: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="hidden grid-cols-2 gap-4 md:grid">
      <div className={`relative flex aspect-[312/560] items-center justify-center overflow-hidden rounded-md ${ISO_GRID}`}>
        <GlassBars className="w-[78%]" />
      </div>
      {/* 원형 차트 자리(차트는 아래에서 따로 그려 꺼내요) */}
      <div ref={pieSlot} className={`relative aspect-[312/560] overflow-hidden rounded-md ${ISO_GRID}`} />
    </div>
  );
}

/**
 * Privacy — 레퍼런스 'Security and compliance, built in' + 다음 구간으로 이어지는 전환(메모 59·64).
 * 섹션이 화면에 고정된 채: 원형 차트가 판에서 화면 가운데로 꺼내지며 커지고 돌아요 →
 * 차트 자리에 구멍이 커지며 뒤에 겹쳐 있던 FAQ가 바로 드러나요(메모 81·82 — 검은 화면만 남는 구간 없음).
 * FAQ는 이 섹션 뒤로 끌어올려져 있어서(--privacy-pull), 이 섹션은 클릭을 막지 않게 pointer-events를 꺼요.
 */
export function Privacy() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pieSlot = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [q, setQ] = useState(0);
  const [g, setG] = useState({ cx: 1100, cy: 450, w: 300, vw: 1440, vh: 900 });
  useMotionValueEvent(scrollYProgress, "change", setQ);

  useLayoutEffect(() => {
    const measure = () => {
      const st = stage.current?.getBoundingClientRect();
      const sl = pieSlot.current?.getBoundingClientRect();
      if (!st || !sl || sl.width === 0) return;
      setG({ cx: sl.left - st.left + sl.width / 2, cy: sl.top - st.top + sl.height / 2, w: sl.width * 1.05, vw: st.width, vh: st.height });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const pl = easeIO(clamp((q - 0.16) / 0.34)); // 꺼내기
  const ex = clamp((q - 0.5) / 0.45); // 하늘로 커지기(가장 먼 모서리까지 닿으면 끝 — 검은 화면만 남는 구간 없이)
  const W = lerp(g.w, g.w * 2, pl);
  const H = (W * PIE_BOX.h) / PIE_BOX.w;
  const pcx = lerp(g.cx, g.vw / 2, pl);
  const pcy = lerp(g.cy, g.vh / 2, pl);
  // 구멍은 원형 차트 윗면 가운데에서 시작해 화면 대각선까지 커져요
  const scale = W / PIE_BOX.w;
  const topY = pcy - PIE.depth * Math.sqrt(1 - PIE.k * PIE.k) * scale;
  const r0 = PIE.r * scale * 0.9;
  const far = Math.hypot(Math.max(pcx, g.vw - pcx), Math.max(topY, g.vh - topY));
  const r = ex > 0 ? lerp(r0, far, Math.pow(ex, 1.6)) : 0;
  const hole = r > 0 ? `radial-gradient(circle at ${pcx}px ${topY}px, transparent ${r}px, black ${r + 1}px)` : "none";
  const contentOp = 1 - clamp((q - 0.22) / 0.16);

  return (
    <section data-section="Privacy" data-header="light" className="relative z-10 md:pointer-events-none">
      {/* 넓은 화면: 고정 + 전환 */}
      <div ref={wrap} className="relative hidden h-[240svh] md:block">
        <div ref={stage} className="sticky top-0 h-svh overflow-hidden">
          <div className="absolute inset-0 bg-bg-primary" style={{ maskImage: hole, WebkitMaskImage: hole }}>
            <div className="container-layout grid h-full items-center gap-12 md:grid-cols-[1fr_1.15fr]" style={{ opacity: contentOp }}>
              <Text />
              <Panels pieSlot={pieSlot} />
            </div>
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute"
            style={{ left: pcx - W * PIE_BOX.x, top: pcy - H * PIE_BOX.y, width: W, opacity: 1 - clamp((ex - 0.2) / 0.35) }}
          >
            <GlassPie {...PIE} rot={pl * 120} lift={0.14} className="w-full" />
          </div>
        </div>
      </div>
      {/* 좁은 화면: 정적 */}
      <div className="bg-bg-primary py-(--section-y) md:hidden">
        <div className="container-layout">
          <Text />
          <div className={`mt-10 flex aspect-square items-center justify-center rounded-md ${ISO_GRID}`}>
            <GlassPie {...PIE} lift={0.14} className="w-[78%]" />
          </div>
        </div>
      </div>
    </section>
  );
}
