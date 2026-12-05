"use client";

import { useId } from "react";
import { smoothPath, TOSS_DATA, type TossKind } from "@/lib/tossCharts";

/**
 * TossChart — 토스 파트 문법의 작은 차트 화면(SVG, 300×260). 흰 카드 안에 넣어 써요.
 * 위: 회색 작은 라벨 + 굵은 숫자(+ 연보라 칩) / 아래: 차트.
 * 메모 212: 편집 툴 차트(DataChart)와 같은 디자인 — 둥근 막대 + 위 옅고 아래 진한 그라데이션(강조 하나만 primary, 나머지 회색),
 * 선은 왼→오 진해지는 선 + 옅어지는 면 + 빛 번진 끝점, 원형은 primary 한 계열 단계 + 흰 틈. 색은 --color-chart-1(= primary 보라).
 * 막대·조각은 .tc-grow · .tc-pop 클래스 — 화면에 들어오면(.is-in) 자라나요(메모 213, InView).
 */
const W = 300;
const H = 260;
const TOP = 78; // 차트 시작
const BOT = 228; // 차트 바닥(아래 눈금 자리 남김)

function f(v: number) {
  return v.toFixed(2);
}

function sector(cx: number, cy: number, r: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${f(cx)} ${f(cy)} L${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))} A${r} ${r} 0 ${large} 1 ${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))} Z`;
}

/** 도넛 조각(바깥 반지름 r · 안 반지름 ri) */
function ring(cx: number, cy: number, r: number, ri: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p = (rr: number, a: number) => `${f(cx + rr * Math.cos(a))} ${f(cy + rr * Math.sin(a))}`;
  return `M${p(r, a0)} A${r} ${r} 0 ${large} 1 ${p(r, a1)} L${p(ri, a1)} A${ri} ${ri} 0 ${large} 0 ${p(ri, a0)} Z`;
}

const C = "var(--color-chart-1)";
const TIER = [1, 0.7, 0.46, 0.28];

/** bare: 라벨·숫자 없이 차트만 / coin: 유리 동전 면(chartCoin)과 같은 굵기 — 선 12 · 끝점 18 + 옅은 테 34(히어로에서 동전으로 바뀔 때) */
/** paper: 차트가 놓인 카드 색 — 원형 · 도넛 조각 사이 틈 색(밤 모드에서 카드가 bg-elevated이면 그 색으로) */
export function TossChart({ kind, className = "", bare = false, coin = false, paper = "var(--color-bg-primary)" }: { kind: TossKind; className?: string; bare?: boolean; coin?: boolean; paper?: string }) {
  const d = TOSS_DATA[kind];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (n: string) => `tc${uid}${n}`;
  const defs = (
    <defs>
      <linearGradient id={g("hi")} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" style={{ stopColor: C, stopOpacity: 0.34 }} />
        <stop offset="1" style={{ stopColor: C }} />
      </linearGradient>
      <linearGradient id={g("base")} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" style={{ stopColor: "var(--color-grey-200)", stopOpacity: 0.4 }} />
        <stop offset="1" style={{ stopColor: "var(--color-grey-200)" }} />
      </linearGradient>
      <linearGradient id={g("area")} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" style={{ stopColor: C, stopOpacity: coin ? 0.4 : 0.3 }} />
        <stop offset="1" style={{ stopColor: C, stopOpacity: 0 }} />
      </linearGradient>
      <linearGradient id={g("stroke")} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style={{ stopColor: C, stopOpacity: 0.45 }} />
        <stop offset="1" style={{ stopColor: C }} />
      </linearGradient>
      <linearGradient id={g("h")} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style={{ stopColor: C, stopOpacity: 0.4 }} />
        <stop offset="1" style={{ stopColor: C }} />
      </linearGradient>
      {TIER.map((op, i) => (
        <linearGradient key={i} id={g(`t${i}`)} x1="0" x2="0.3" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: C, stopOpacity: op }} />
          <stop offset="1" style={{ stopColor: C, stopOpacity: op * 0.72 }} />
        </linearGradient>
      ))}
    </defs>
  );
  const ch = BOT - TOP;
  let body: React.ReactNode = null;

  if (kind === "bar") {
    const n = d.data.length;
    const bw = 30;
    const gap = (W - n * bw) / (n - 1);
    body = d.data.map((v, i) => {
      const x = i * (bw + gap);
      const h = v * ch;
      const on = i === d.hi;
      return (
        <g key={i}>
          <rect className="tc-grow" style={{ animationDelay: `${i * 50}ms` }} x={f(x)} y={f(BOT - h)} width={bw} height={f(h)} rx={9} fill={`url(#${g(on ? "hi" : "base")})`} />
          {on && (
            <text x={x + bw / 2} y={BOT - h - 10} textAnchor="middle" className="fill-text-brand" fontSize="13" fontWeight="700">
              {d.value.replace("점", "")}
            </text>
          )}
          <text x={x + bw / 2} y={BOT + 22} textAnchor="middle" className="fill-text-secondary" fontSize="12">
            {d.ticks?.[i]}
          </text>
        </g>
      );
    });
  } else if (kind === "line" || kind === "dots") {
    const pts = d.data.map((v, i) => [(i / (d.data.length - 1)) * (W - 14) + 7, BOT - v * ch] as [number, number]);
    const line = kind === "line" ? smoothPath(pts) : `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")}`;
    const last = pts[pts.length - 1];
    body = (
      <>
        {kind === "line" && <path className="tc-fade" d={`${line} L${f(last[0])} ${BOT} L${f(pts[0][0])} ${BOT} Z`} fill={`url(#${g("area")})`} />}
        <path className="tc-draw" pathLength={1} d={line} fill="none" stroke={`url(#${g("stroke")})`} strokeWidth={coin ? 12 : 4.5} strokeLinecap="round" strokeLinejoin="round" />
        {kind === "dots" && pts.slice(0, -1).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4.5" style={{ fill: "var(--color-bg-primary)", stroke: C }} strokeWidth="3" />)}
        {coin ? (
          <>
            <circle cx={last[0]} cy={last[1]} r="34" style={{ fill: C, fillOpacity: 0.3 }} />
            <circle cx={last[0]} cy={last[1]} r="18" style={{ fill: C }} />
          </>
        ) : (
          <>
            <circle cx={last[0]} cy={last[1]} r="14" style={{ fill: C, fillOpacity: 0.16 }} />
            <circle cx={last[0]} cy={last[1]} r="6.5" style={{ fill: C }} />
          </>
        )}
      </>
    );
  } else if (kind === "pie" || kind === "donut") {
    const total = d.data.reduce((a, b) => a + b, 0);
    const donut = kind === "donut";
    // 12/03 사용자: 홈 도넛 카드가 어색해 보임(둥근 끝 호가 서로 겹쳐 덩어리처럼 보이고, 가운데 숫자 · 범례가 원형 카드와 달랐음)
    // → 원형 카드와 같은 자리(왼쪽 원 + 오른쪽 범례) · 같은 단계 색 · 흰 틈, 가운데 구멍에 합계(편집 툴 도넛과 같은 문법)
    const cx = 74;
    const cy = TOP + ch / 2 + 6;
    const r = 66;
    const ri = r * 0.58;
    // 조각 경계각을 먼저 한 번에 계산해요(앞 조각 끝 = 다음 조각 시작)
    const edges = [-Math.PI / 2];
    for (const v of d.data) edges.push(edges[edges.length - 1] + (v / total) * Math.PI * 2);
    const parts = d.data.map((v, i) => ({ a0: edges[i], a1: edges[i + 1], i, v }));
    body = (
      <>
        {parts.map((p) => (
          <path
            key={p.i}
            className="tc-pop"
            style={{ transformOrigin: `${cx}px ${cy}px`, animationDelay: `${p.i * 60}ms`, stroke: paper }}
            d={donut ? ring(cx, cy, r, ri, p.a0, p.a1) : sector(cx, cy, r, p.a0, p.a1)}
            fill={`url(#${g(`t${p.i}`)})`}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        ))}
        {donut && d.total && (
          <>
            <text x={cx} y={cy + 2} textAnchor="middle" className="fill-text-primary" fontSize="15" fontWeight="700">
              {d.total}
            </text>
            <text x={cx} y={cy + 18} textAnchor="middle" className="fill-text-secondary" fontSize="11">
              합계
            </text>
          </>
        )}
        {d.names?.map((n, i) => (
            <g key={n} transform={`translate(168 ${TOP + 34 + i * 34})`}>
              <circle cx="5" cy="-4" r="5" style={{ fill: C, fillOpacity: TIER[i] }} />
              <text x="18" y="0" className="fill-text-secondary" fontSize="13">
                {n}
              </text>
              <text x={W - 168} y="0" textAnchor="end" className="fill-text-primary" fontSize="13" fontWeight="700">
                {d.data[i]}%
              </text>
            </g>
          ))}
      </>
    );
  } else if (kind === "group") {
    const n = d.data.length;
    const bw = 18;
    const slot = W / n;
    body = (
      <>
        {d.data.map((v, i) => {
          const x = i * slot + (slot - bw * 2 - 4) / 2;
          const v2 = d.data2?.[i] ?? 0;
          const bar = (bx: number, h: number, fill: string, k: number) => (
            <rect className="tc-grow" style={{ animationDelay: `${k * 50}ms` }} x={f(bx)} y={f(BOT - h)} width={bw} height={f(h)} rx={7} fill={fill} />
          );
          return (
            <g key={i}>
              {bar(x, v * ch, `url(#${g("base")})`, i * 2)}
              {bar(x + bw + 4, v2 * ch, `url(#${g("hi")})`, i * 2 + 1)}
            </g>
          );
        })}
        {d.names?.map((n, i) => (
          <g key={n} transform={`translate(${i * 44} ${BOT + 22})`}>
            <circle cx="5" cy="-4" r="5" style={{ fill: i === 0 ? "var(--color-grey-200)" : C }} />
            <text x="15" y="0" className="fill-text-secondary" fontSize="12">
              {n}
            </text>
          </g>
        ))}
      </>
    );
  } else if (kind === "area") {
    const xs = (i: number) => (i / (d.data.length - 1)) * W;
    const top = d.data.map((v, i) => [xs(i), BOT - v * ch] as [number, number]);
    const low = (d.data2 ?? []).map((v, i) => [xs(i), BOT - v * ch] as [number, number]);
    body = (
      <>
        <path className="tc-fade" d={`${smoothPath(top)} L${W} ${BOT} L0 ${BOT} Z`} fill={`url(#${g("area")})`} />
        <path className="tc-fade" d={`${smoothPath(low)} L${W} ${BOT} L0 ${BOT} Z`} fill={`url(#${g("hi")})`} />
        <path className="tc-draw" pathLength={1} d={smoothPath(top)} fill="none" stroke={`url(#${g("stroke")})`} strokeWidth="3" strokeLinecap="round" />
      </>
    );
  } else if (kind === "hbar") {
    body = d.data.map((v, i) => {
      const y = TOP + 8 + i * 38;
      return (
        <g key={i}>
          <rect className="tc-grow-x" style={{ animationDelay: `${i * 50}ms` }} x="0" y={y} width={f(v * W)} height="22" rx="11" fill={`url(#${g(i === 0 ? "h" : "base")})`} />
        </g>
      );
    });
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={d.alt} style={{ overflow: "visible" }}>
      {defs}
      {!bare && (
        <text x="0" y="14" className="fill-text-secondary" fontSize="14">
          {d.label}
        </text>
      )}
      {!bare && (
        <text x="0" y="46" className="fill-text-primary" fontSize="26" fontWeight="700" letterSpacing="-0.02em">
          {d.value}
        </text>
      )}
      {!bare && d.chip && (
        <g transform={`translate(${W - 58} 24)`}>
          <rect width="58" height="26" rx="13" style={{ fill: "var(--color-violet-50)" }} />
          <text x="29" y="18" textAnchor="middle" className="fill-text-brand" fontSize="13" fontWeight="700">
            {d.chip}
          </text>
        </g>
      )}
      {body}
    </svg>
  );
}
