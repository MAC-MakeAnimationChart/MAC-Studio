"use client";

import { useId } from "react";

/**
 * MiniChart — 화면 속 예시 차트(SVG). 색은 차트 팔레트 토큰만 써요.
 * t(0~1)로 그려지는 정도를 조절해 스크롤 연출에 씁니다.
 * 메모 212: 편집 툴 차트(DataChart)와 같은 디자인 — 둥근 막대 + 위 옅고 아래 진한 그라데이션(가장 큰 값만 고른 색, 나머지 회색),
 * 선은 왼→오 진해지는 선 + 옅어지는 면 + 빛 번진 끝점, 원형은 고른 색 한 계열 단계 + 흰 틈. 격자선·세로 눈금은 없애고 아래 항목 이름만.
 */
export const SAMPLE = {
  months: ["1월", "2월", "3월", "4월", "5월", "6월"],
  visits: [1180, 1860, 1490, 2310, 2140, 2890],
  share: [38, 24, 18, 12, 8],
};
const TIER = [1, 0.74, 0.52, 0.36, 0.24];

type Kind = "bar" | "line" | "pie" | "group" | "area" | "donut";

export function MiniChart({
  kind,
  t = 1,
  color = "var(--color-chart-1)",
  tone = "light",
  showValues = false,
  showAxis = true,
  surface,
  palette,
  className,
}: {
  kind: Kind;
  t?: number;
  color?: string;
  tone?: "light" | "dark";
  showValues?: boolean;
  showAxis?: boolean;
  /** 차트가 놓인 바탕색(원형 조각 사이 틈·도넛 구멍) — 색 카드 위에서 쓰기 */
  surface?: string;
  /** 여러 색을 쓰는 차트(원형·그룹·면적)의 색 목록 — 없으면 고른 색 한 계열 */
  palette?: readonly string[];
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `mc${uid}${n}`;
  const W = 320,
    H = 200,
    L = 12,
    B = 26,
    T = 18,
    R = 12;
  const iw = W - L - R,
    ih = H - B - T;
  const label = tone === "dark" ? "rgb(255 255 255 / 0.55)" : "var(--color-chart-muted)";
  const base = tone === "dark" ? "rgb(255 255 255 / 0.16)" : "var(--color-grey-200)";
  const gap = surface ?? (tone === "dark" ? "var(--color-night-950)" : "var(--color-bg-primary)");
  const max = 3000;
  const y = (v: number) => T + ih - (v / max) * ih;
  const axis = showAxis && (kind === "bar" || kind === "line" || kind === "group" || kind === "area");
  const hi = SAMPLE.visits.indexOf(Math.max(...SAMPLE.visits));
  const fillAt = (i: number) => (palette ? { c: palette[i % palette.length], o: 1 } : { c: color, o: TIER[i] ?? 0.2 });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="예시 차트">
      <defs>
        <linearGradient id={g("hi")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.34} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
        <linearGradient id={g("base")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={base} stopOpacity={0.45} />
          <stop offset="1" stopColor={base} />
        </linearGradient>
        <linearGradient id={g("area")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.3} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={g("stroke")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={color} stopOpacity={0.45} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
        {SAMPLE.share.map((_, i) => (
          <linearGradient key={i} id={g(`t${i}`)} x1="0" x2="0.3" y1="0" y2="1">
            <stop offset="0" stopColor={fillAt(i).c} stopOpacity={fillAt(i).o} />
            <stop offset="1" stopColor={fillAt(i).c} stopOpacity={fillAt(i).o * 0.72} />
          </linearGradient>
        ))}
      </defs>
      {axis &&
        SAMPLE.months.map((m, i) => (
          <text key={m} x={L + (iw / 6) * (i + 0.5)} y={H - 7} textAnchor="middle" fontSize="10" fontWeight={kind === "bar" && i === hi ? 700 : 400} fill={kind === "bar" && i === hi && tone !== "dark" ? "var(--color-text-primary)" : label}>
            {m}
          </text>
        ))}

      {kind === "bar" &&
        SAMPLE.visits.map((v, i) => {
          const k = Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
          const bw = (iw / 6) * 0.72;
          const x = L + (iw / 6) * (i + 0.5) - bw / 2;
          const hh = Math.max((v / max) * ih * k, k > 0 ? 3 : 0);
          const on = i === hi;
          return (
            <g key={i}>
              <rect x={x} y={T + ih - hh} width={bw} height={hh} rx={Math.min(7, hh / 2)} fill={`url(#${g(on ? "hi" : "base")})`} />
              {showValues && k > 0.95 && hh > 22 && (
                <text x={x + bw / 2} y={T + ih - 8} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={on ? "var(--color-text-on-brand)" : label}>
                  {v.toLocaleString()}
                </text>
              )}
            </g>
          );
        })}

      {kind === "group" &&
        SAMPLE.visits.map((v, i) => {
          const k = Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
          const bw = (iw / 6) * 0.32;
          const cx = L + (iw / 6) * (i + 0.5);
          const v2 = v * (0.55 + ((i * 37) % 30) / 100);
          const h1 = (v / max) * ih * k;
          const h2 = (v2 / max) * ih * k;
          return (
            <g key={i}>
              <rect x={cx - bw - 1.5} y={T + ih - h1} width={bw} height={h1} rx={Math.min(5, h1 / 2)} fill={`url(#${g("hi")})`} />
              <rect x={cx + 1.5} y={T + ih - h2} width={bw} height={h2} rx={Math.min(5, h2 / 2)} fill={`url(#${g("base")})`} />
            </g>
          );
        })}

      {(kind === "line" || kind === "area") &&
        (() => {
          const pts = SAMPLE.visits.map((v, i) => [L + (iw / 6) * (i + 0.5), y(v)] as const);
          const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
          const len = 600;
          const last = pts[pts.length - 1];
          if (kind === "area") {
            const pts2 = SAMPLE.visits.map((v, i) => [L + (iw / 6) * (i + 0.5), y(v * 0.55)] as const);
            const a1 = `${d} L${pts[5][0]},${T + ih} L${pts[0][0]},${T + ih} Z`;
            const d2 = pts2.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" ");
            const a2 = `${d2} L${pts2[5][0]},${T + ih} L${pts2[0][0]},${T + ih} Z`;
            return (
              <g style={{ opacity: Math.min(1, t * 1.4) }}>
                <path d={a1} fill={`url(#${g("area")})`} />
                <path d={a2} fill={`url(#${g("hi")})`} />
              </g>
            );
          }
          return (
            <g>
              <path d={`${d} L${last[0]},${T + ih} L${pts[0][0]},${T + ih} Z`} fill={`url(#${g("area")})`} style={{ opacity: Math.min(1, t * 1.2) }} />
              <path d={d} fill="none" stroke={`url(#${g("stroke")})`} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - Math.min(1, t))} />
              {t >= 0.99 && (
                <>
                  <circle cx={last[0]} cy={last[1]} r="9" fill={color} fillOpacity={0.16} />
                  <circle cx={last[0]} cy={last[1]} r="4.5" fill={color} />
                </>
              )}
            </g>
          );
        })()}

      {(kind === "pie" || kind === "donut") &&
        (() => {
          const cx = W / 2 - 50,
            cy = H / 2,
            r = 78;
          const total = SAMPLE.share.reduce((a, b) => a + b, 0);
          let acc = 0;
          return (
            <g>
              {SAMPLE.share.map((s, i) => {
                const a0 = (acc / total) * Math.PI * 2 * Math.min(1, t) - Math.PI / 2;
                acc += s;
                const a1 = (acc / total) * Math.PI * 2 * Math.min(1, t) - Math.PI / 2;
                const large = a1 - a0 > Math.PI ? 1 : 0;
                const p0 = [(cx + r * Math.cos(a0)).toFixed(2), (cy + r * Math.sin(a0)).toFixed(2)];
                const p1 = [(cx + r * Math.cos(a1)).toFixed(2), (cy + r * Math.sin(a1)).toFixed(2)];
                return <path key={i} d={`M${cx},${cy} L${p0[0]},${p0[1]} A${r},${r} 0 ${large} 1 ${p1[0]},${p1[1]} Z`} fill={`url(#${g(`t${i}`)})`} stroke={gap} strokeWidth="3" strokeLinejoin="round" />;
              })}
              {kind === "donut" && <circle cx={cx} cy={cy} r={r * 0.56} fill={gap} />}
              {kind === "donut" && (
                <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="600" fill={tone === "dark" ? "var(--color-bg-primary)" : "var(--color-text-primary)"}>
                  100%
                </text>
              )}
              {SAMPLE.share.map((s, i) => (
                <g key={`l${i}`} transform={`translate(${W / 2 + 46}, ${H / 2 - 48 + i * 21})`}>
                  <rect x="-2" y="-5" width="104" height="18" rx="9" fill={tone === "dark" ? "rgb(255 255 255 / 0.08)" : "var(--color-canvas)"} />
                  <circle cx="7" cy="4" r="4" fill={fillAt(i).c} fillOpacity={fillAt(i).o} />
                  <text x="15" y="7.5" fontSize="9.5" fill={label}>
                    {["대학원생", "학부생", "연구원", "교직원", "기타"][i]} {s}%
                  </text>
                </g>
              ))}
            </g>
          );
        })()}
    </svg>
  );
}
