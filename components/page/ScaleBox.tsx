"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * ScaleBox — 고정 크기(w×h)로 그린 목업을 부모 칸에 맞춰 통째로 줄여 가운데에 놓아요.
 * fit: 칸 대비 차지할 비율(가로·세로 중 더 빡빡한 쪽 기준). 크기를 재기 전에는 숨겨서 큰 원본이 번쩍이지 않게 해요.
 */
export function ScaleBox({ w, h, fit = 0.86, children, className = "absolute inset-0" }: { w: number; h: number; fit?: number; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setK(Math.min((r.width * fit) / w, (r.height * fit) / h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, fit]);

  return (
    <div ref={box} className={className}>
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width: w, height: h, transform: `translate(-50%, -50%) scale(${k})`, visibility: k > 0 ? "visible" : "hidden" }}
      >
        {children}
      </div>
    </div>
  );
}
