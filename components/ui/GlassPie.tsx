"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/reduced-motion";

/**
 * GlassPie — 유리 느낌 3D 원형 차트(핀 290271138499912734 카카오모빌리티 NEMO 2023 인트로의 유리 블록 질감).
 * 면은 반투명 그라데이션 + 흰 모서리 선으로 선명하게, 그림자는 없어요.
 * 그리기: 조각을 뒤 → 앞 순서로, 조각마다 잘린 면 → 바깥 벽 → 윗면(보이는 면만).
 * 움직임(처음 보일 때부터 시간 기준): 조각이 바깥에서 모여 들어오고(assemble) → 강조 조각이 2.4초마다 바뀌며 위로 들려요.
 *   spin을 주면 천천히 돌아요. 움직임 줄이기면 모인 상태로 멈춰 있어요.
 * 좌표: 바닥 가운데가 (0,0). k = 윗면 타원의 세로/가로 비율(내려다보는 각도), h = 높이가 화면에 보이는 비율.
 */

export type PieSlice = { v: number; c: string };

type Opts = {
  slices: readonly PieSlice[];
  r: number;
  k: number;
  depth: number;
  spin?: number; // 한 바퀴에 걸리는 초(0이면 안 돎)
  rot?: number; // 추가 회전(도)
  lift?: number; // 강조 조각이 바깥·위로 들리는 정도(반지름 대비)
  cycle?: boolean; // 강조 조각을 돌아가며 바꾸기
};

export function useLocalClock(ref: React.RefObject<Element | null>) {
  const [t, setT] = useState(0);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (!el || rm) return;
    let raf = 0;
    let start = -1;
    let acc = 0;
    let visible = false;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      if (start < 0) start = now;
      acc += Math.min(64, now - (last || now));
      last = now;
      setT(acc / 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = 0;
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [ref]);
  return { t, reduce };
}

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const f = (v: number) => v.toFixed(2); // 서버·브라우저 계산 오차로 생기는 불일치 방지

/** <svg> 안에 넣는 원형 차트 묶음 */
export function GlassPieG({ slices, r, k, depth, spin = 0, rot = 0, lift = 0.12, cycle = true, t, reduce }: Opts & { t: number; reduce: boolean }) {
  const uid = useId().replace(/:/g, "");
  const h = Math.sqrt(1 - k * k);
  const total = slices.reduce((a, b) => a + b.v, 0);
  const base = -Math.PI / 2 + (rot * Math.PI) / 180 + (spin > 0 && !reduce ? (t / spin) * Math.PI * 2 : 0);
  const active = cycle && !reduce ? Math.floor(Math.max(0, t - 1.4) / 2.4) % slices.length : 0;
  const P = (x: number, y: number, z: number) => [x, y * k - z * h] as const;
  const pt = (p: readonly [number, number]) => `${f(p[0])} ${f(p[1])}`;

  // 조각 경계각을 먼저 한 번에 계산해요(앞 조각 끝 = 다음 조각 시작)
  const edges = [base];
  for (const s of slices) edges.push(edges[edges.length - 1] + (s.v / total) * Math.PI * 2);
  const parts = slices.map((s, i) => {
    const a0 = edges[i];
    const a1 = edges[i + 1];
    const mid = (a0 + a1) / 2;
    // 모이기: 조각마다 0.12초 간격으로 바깥에서 들어와요
    const asm = reduce ? 1 : easeOut((t - i * 0.12) / 0.9);
    // 강조: 지금 조각은 바깥·위로 들려요(바뀔 때 0.5초 동안 부드럽게)
    const sinceSwitch = reduce || !cycle ? 1 : (Math.max(0, t - 1.4) % 2.4) / 0.5;
    const on = i === active ? easeOut(sinceSwitch) : i === (active - 1 + slices.length) % slices.length && cycle && !reduce && t > 3.8 ? 1 - easeOut(sinceSwitch) : 0;
    const out = (1 - asm) * r * 0.9 + on * r * lift;
    const ox = Math.cos(mid) * out;
    const oy = Math.sin(mid) * out;
    const up = on * depth * 0.7 + (1 - asm) * depth * 1.5;
    return { ...s, i, a0, a1, mid, ox, oy, up, asm, off: out > r * 0.02 };
  });

  const order = [...parts].sort((a, b) => a.oy + Math.sin(a.mid) * r * 0.66 - (b.oy + Math.sin(b.mid) * r * 0.66));

  return (
    <g>
      <defs>
        {parts.map((p) => (
          <g key={p.i}>
            <linearGradient id={`${uid}t${p.i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" style={{ stopColor: `color-mix(in oklab, var(--color-${p.c}) 40%, white)` }} />
              <stop offset="1" style={{ stopColor: `color-mix(in oklab, var(--color-${p.c}) 78%, white)` }} />
            </linearGradient>
            <linearGradient id={`${uid}w${p.i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: `color-mix(in oklab, var(--color-${p.c}) 70%, white)` }} />
              <stop offset="1" style={{ stopColor: `var(--color-${p.c})` }} />
            </linearGradient>
          </g>
        ))}
        <linearGradient id={`${uid}gloss`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0.2" stopColor="white" stopOpacity="0" />
          <stop offset="0.45" stopColor="white" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      {order.map((p) => {
        const z0 = p.up;
        const z1 = p.up + depth;
        const C = (z: number) => P(p.ox, p.oy, z);
        const R = (a: number, z: number) => P(p.ox + r * Math.cos(a), p.oy + r * Math.sin(a), z);
        const large = p.a1 - p.a0 > Math.PI ? 1 : 0;
        const rx = r;
        const ry = r * k;
        // 바깥 벽: 앞쪽 반원(0~π, 2π~3π)과 겹치는 부분만
        const walls: [number, number][] = [];
        for (const [s0, s1] of [
          [0, Math.PI],
          [2 * Math.PI, 3 * Math.PI],
          [-2 * Math.PI, -Math.PI],
        ] as const) {
          const b0 = Math.max(p.a0, s0);
          const b1 = Math.min(p.a1, s1);
          if (b1 > b0 + 0.001) walls.push([b0, b1]);
        }
        // 잘린 면: 이 조각이나 옆 조각이 떨어져 있을 때만 보여요
        const prev = parts[(p.i - 1 + parts.length) % parts.length];
        const next = parts[(p.i + 1) % parts.length];
        const cuts: number[] = [];
        if ((p.off || prev.off) && Math.cos(p.a0) < 0) cuts.push(p.a0);
        if ((p.off || next.off) && Math.cos(p.a1) > 0) cuts.push(p.a1);
        const op = Math.min(1, p.asm * 1.4);
        return (
          <g key={p.i} style={{ opacity: op }} strokeLinejoin="round">
            {cuts.map((a) => (
              <path
                key={a}
                d={`M${pt(C(z1))} L${pt(R(a, z1))} L${pt(R(a, z0))} L${pt(C(z0))} Z`}
                style={{ fill: `color-mix(in oklab, var(--color-${p.c}) 62%, white)` }}
                fillOpacity={0.9}
                stroke="white"
                strokeOpacity={0.85}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {walls.map(([b0, b1]) => (
              <path
                key={b0}
                d={`M${pt(R(b0, z1))} A${f(rx)} ${f(ry)} 0 0 1 ${pt(R(b1, z1))} L${pt(R(b1, z0))} A${f(rx)} ${f(ry)} 0 0 0 ${pt(R(b0, z0))} Z`}
                fill={`url(#${uid}w${p.i})`}
                fillOpacity={0.88}
                stroke="white"
                strokeOpacity={0.6}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path
              d={`M${pt(C(z1))} L${pt(R(p.a0, z1))} A${f(rx)} ${f(ry)} 0 ${large} 1 ${pt(R(p.a1, z1))} Z`}
              fill={`url(#${uid}t${p.i})`}
              fillOpacity={0.94}
              stroke="white"
              strokeWidth={1.4}
              vectorEffect="non-scaling-stroke"
            />
            <path d={`M${pt(C(z1))} L${pt(R(p.a0, z1))} A${f(rx)} ${f(ry)} 0 ${large} 1 ${pt(R(p.a1, z1))} Z`} fill={`url(#${uid}gloss)`} />
          </g>
        );
      })}
    </g>
  );
}

/** 혼자 쓰는 원형 차트(자기 <svg>를 가져요). 처음 보일 때부터 움직여요. */
export function GlassPie({ className = "", ...o }: Opts & { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const { t, reduce } = useLocalClock(ref);
  const h = Math.sqrt(1 - o.k * o.k);
  const pad = o.r * 0.32;
  const top = o.r * o.k + o.depth * h * 2.4 + pad;
  const bottom = o.r * o.k + pad;
  return (
    <svg ref={ref} viewBox={`${f(-o.r - pad)} ${f(-top)} ${f(2 * (o.r + pad))} ${f(top + bottom)}`} className={className} aria-hidden style={{ overflow: "visible" }}>
      <GlassPieG {...o} t={t} reduce={reduce} />
    </svg>
  );
}

/** viewBox 안에서 바닥 가운데(0,0)가 차지하는 비율 — 다른 요소와 위치를 맞출 때 써요 */
export function glassPieAnchor(o: { r: number; k: number; depth: number }) {
  const h = Math.sqrt(1 - o.k * o.k);
  const pad = o.r * 0.32;
  const top = o.r * o.k + o.depth * h * 2.4 + pad;
  const bottom = o.r * o.k + pad;
  return { x: 0.5, y: top / (top + bottom), w: 2 * (o.r + pad), h: top + bottom };
}
