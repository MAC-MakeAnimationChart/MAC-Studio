"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * IsoBlock — 아이소메트릭 3D 막대 블록 (레퍼런스의 노란 3D 블록 자리)
 * 기존 MAC 로딩 애니메이션(막대 3개)과 같은 형태 언어를 바이올렛 Rising 색으로 칠해요.
 * cols: [x, y, 높이] 목록. 높이 1 = 한 칸.
 * glass: 유리 느낌(반투명 면 + 흰 모서리 선, 핀 290271138499912734 NEMO 질감) — 그림자 없이 선명하게.
 */
export type IsoCol = readonly [number, number, number];

export const SHAPES: Record<string, readonly IsoCol[]> = {
  bar1: [[0, 0, 2.2]],
  bar3: [
    [0, 0, 1],
    [1, 0, 1.6],
    [2, 0, 2.3],
  ],
  cross: [
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 1.7],
    [2, 1, 1],
    [1, 2, 1],
  ],
  step: [
    [0, 0, 1.6],
    [1, 0, 1],
    [0, 1, 1],
    [1, 1, 0.5],
  ],
  pair: [
    [0, 0, 1.4],
    [0, 1, 0.8],
  ],
  wall: [
    [0, 0, 0.6],
    [1, 0, 1.1],
    [2, 0, 1.7],
    [3, 0, 2.2],
  ],
  tee: [
    [0, 0, 1],
    [1, 0, 1],
    [2, 0, 1],
    [1, 1, 1.6],
  ],
};

const C = Math.cos(Math.PI / 6);

function project(x: number, y: number, z: number, u: number, ox: number, oy: number) {
  return [ox + (x - y) * C * u, oy + (x + y) * 0.5 * u - z * u] as const;
}

export function IsoBlock({
  shape,
  unit = 40,
  t = 1,
  className,
  shadow = true,
  glass = false,
}: {
  shape: keyof typeof SHAPES | readonly IsoCol[];
  unit?: number;
  t?: number;
  className?: string;
  shadow?: boolean;
  glass?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const cols = typeof shape === "string" ? SHAPES[shape] : shape;
  const maxX = Math.max(...cols.map((c) => c[0])) + 1;
  const maxY = Math.max(...cols.map((c) => c[1])) + 1;
  const maxZ = Math.max(...cols.map((c) => c[2]));
  const w = (maxX + maxY) * C * unit;
  const h = ((maxX + maxY) * 0.5 + maxZ) * unit;
  const pad = unit * 0.5;
  const ox = maxY * C * unit + pad;
  const oy = maxZ * unit + pad;
  const sorted = [...cols].sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  const pts = (arr: (readonly [number, number])[]) => arr.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${w + pad * 2} ${h + pad * 2}`}
      className={className}
      aria-hidden
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={glass ? "white" : "var(--color-violet-50)"} />
          <stop offset="1" stopColor="var(--color-violet-100)" />
        </linearGradient>
        <linearGradient id={`${id}left`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={glass ? "var(--color-violet-100)" : "var(--color-violet-200)"} />
          <stop offset="1" stopColor={glass ? "var(--color-violet-300)" : "var(--color-violet-400)"} />
        </linearGradient>
        <linearGradient id={`${id}right`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={glass ? "var(--color-violet-300)" : "var(--color-violet-400)"} />
          <stop offset="1" stopColor={glass ? "var(--color-violet-500)" : "var(--color-violet-700)"} />
        </linearGradient>
        <filter id={`${id}blur`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation={unit * 0.22} />
        </filter>
      </defs>
      {shadow && (
        <ellipse
          cx={ox + ((maxX - maxY) * C * unit) / 2}
          cy={oy + ((maxX + maxY) * 0.5 * unit) / 1 - unit * 0.1}
          rx={((maxX + maxY) * C * unit) / 2}
          ry={unit * 0.32}
          fill="var(--color-violet-900)"
          opacity={0.16 * t}
          filter={`url(#${id}blur)`}
        />
      )}
      {sorted.map(([x, y, zh], i) => {
        const z = Math.max(0.04, zh * t);
        const P = (a: number, b: number, c: number) => project(a, b, c, unit, ox, oy);
        const top = [P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)];
        const left = [P(x, y + 1, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, z), P(x, y + 1, z)];
        const right = [P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x + 1, y + 1, z), P(x + 1, y, z)];
        return (
          <g key={i} strokeLinejoin="round">
            <polygon points={pts(left)} fill={`url(#${id}left)`} fillOpacity={glass ? 0.82 : 1} stroke={glass ? "white" : undefined} strokeOpacity={0.7} strokeWidth={glass ? 1 : undefined} vectorEffect="non-scaling-stroke" />
            <polygon points={pts(right)} fill={`url(#${id}right)`} fillOpacity={glass ? 0.82 : 1} stroke={glass ? "white" : undefined} strokeOpacity={0.55} strokeWidth={glass ? 1 : undefined} vectorEffect="non-scaling-stroke" />
            <polygon points={pts(top)} fill={`url(#${id}top)`} fillOpacity={glass ? 0.95 : 1} stroke="white" strokeOpacity={glass ? 1 : 0.55} strokeWidth={glass ? 1.4 : unit * 0.02} vectorEffect={glass ? "non-scaling-stroke" : undefined} />
          </g>
        );
      })}
    </svg>
  );
}

/** 처음 보일 때(또는 key가 바뀔 때) 막대가 탄성 있게 차오르는 블록 */
export function IsoBlockRise({
  shape,
  unit,
  className,
  delay = 0,
  glass = false,
}: {
  shape: keyof typeof SHAPES | readonly IsoCol[];
  unit?: number;
  className?: string;
  delay?: number;
  glass?: boolean;
}) {
  const [t, setT] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let started = false;
    setT(0.02);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        const t0 = performance.now() + delay;
        const dur = 900;
        const tick = (now: number) => {
          const k = Math.min(1, Math.max(0, (now - t0) / dur));
          // easeOutBack — 로딩 애니메이션처럼 끝에서 살짝 튕김
          const c1 = 1.70158,
            c3 = c1 + 1;
          const v = k === 0 ? 0.02 : 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
          setT(Math.max(0.02, v));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [delay, shape]);
  return (
    <div ref={ref} className={className}>
      <IsoBlock shape={shape} unit={unit} t={t} shadow={false} glass={glass} />
    </div>
  );
}
