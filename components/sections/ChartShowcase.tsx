"use client";

import { useScroll } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { ChartCard } from "@/components/mock/ChartCard";
import { Chip } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { gallery } from "@/content/home";

/**
 * ChartShowcase — 만들 수 있는 차트를 소개하고, 그대로 차트 목록으로 이어져요(메모 56).
 * A. 쌓기: 지금 카드 한 장만 크게, 차트만 보여요(메모 62·65·73). 다음 카드들은 그 뒤 오른쪽 위로 가장자리만 겹쳐 보이고,
 *    지금 카드는 늘 맨 앞이라 가려지지 않아요. 다 본 카드는 아래로 내려가요.
 *    오른쪽 글자 목록은 토스 쇼핑 구간 구조(폭 360 · 진행 막대 1px · 지금 1 / 나머지 0.4).
 * B. 내려가 펼치기: 마지막 카드까지 보면 카드들이 아래 한 줄로 모이고, 설명·이름이 카드 아래로 이어져 나타나요.
 * C. 흐르기: 그 줄이 세로 스크롤 1px당 0.91px씩 가로로 흘러가요(토스 광고 구간).
 */

const CARD = { w: 332, h: 467 };
const GAP = 20;
const HOLD = 0.35;
const A_STEP = 0.85; // 카드 한 장당 스크롤(화면 높이 배수)
const B_LEN = 1.0; // 펼치기 구간(화면 높이 배수)
const RATE = 0.91;

const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

type Box = { L: number; CW: number; vw: number; vh: number; listW: number; capH: number };

function useBox(ref: React.RefObject<HTMLDivElement | null>) {
  const [box, setBox] = useState<Box>({ L: 108, CW: 1224, vw: 1440, vh: 900, listW: 360, capH: 84 });
  useLayoutEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const L = r.left + parseFloat(cs.paddingLeft);
      const CW = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const root = getComputedStyle(document.documentElement);
      const listW = parseFloat(root.getPropertyValue("--feature-list-w")) || 360;
      const capH = parseFloat(root.getPropertyValue("--card-caption-h")) || 84;
      setBox({ L, CW, vw: window.innerWidth, vh: window.innerHeight, listW, capH });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref]);
  return box;
}

function Pinned() {
  const wrap = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const box = useBox(container);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [px, setPx] = useState(0);
  const n = gallery.cards.length;

  const rowScale = Math.min(1, (box.vh * 0.56) / CARD.h);
  const rowW = (n * (CARD.w + GAP) - GAP) * rowScale;
  const dist = Math.max(0, rowW - box.CW);
  const aLen = n * A_STEP * box.vh;
  const bLen = B_LEN * box.vh;
  const cLen = dist / RATE;
  const total = aLen + bLen + cLen;

  useLayoutEffect(() => {
    const update = () => setPx(scrollYProgress.get() * total);
    update();
    return scrollYProgress.on("change", update);
  }, [scrollYProgress, total]);

  // A: 몇 번째 카드가 앞에 있는지
  const s = Math.min(n - 1, px / (A_STEP * box.vh));
  const i = Math.floor(s);
  const local = s - i;
  const trans = i < n - 1 ? easeIO(clamp((local - HOLD) / (1 - HOLD))) : 0;
  const pos = Math.min(n - 1, i + trans);
  // B · C
  const b = clamp((px - aLen) / bLen);
  const c = cLen > 0 ? clamp((px - aLen - bLen) / cLen) : 0;

  // 쌓기: 왼쪽 칸 가운데에 지금 카드를 크게(차트만 보이는 높이 기준)
  const LW = box.CW - box.listW;
  const HV = CARD.h - box.capH;
  const BIG = Math.min((box.vh * 0.66) / HV, (LW * 0.62) / CARD.w);
  const cx = box.L + LW / 2 - 28;
  const cy = box.vh * 0.53;
  const f = gallery.cards.map((_, k) => clamp(1 - Math.abs(pos - k)));
  // 덱 자리 r(0 = 맨 앞): 다 본 카드는 사라지지 않고 맨 뒤로 들어가요(메모 89)
  const slot = (r: number) => {
    const sc = BIG * (1 - 0.045 * r);
    return { x: cx - (CARD.w * sc) / 2 + r * 0.05 * CARD.w * BIG, y: cy - (HV * sc) / 2 - r * 0.05 * HV * BIG, s: sc };
  };
  const stacked = gallery.cards.map((_, k) => {
    const r = (((k - pos) % n) + n) % n;
    if (r <= n - 1) {
      const a = slot(r);
      return { ...a, z: 50 - Math.round(r * 8), rot: 0 };
    }
    // 맨 앞에서 빠져나와(왼쪽 아래로 살짝 빼냈다가) 맨 뒤 자리로 들어가는 중
    const t = n - r; // 0 → 1
    const a = slot(0);
    const z = slot(n - 1);
    const arc = Math.sin(t * Math.PI);
    return {
      x: lerp(a.x, z.x, t) - arc * CARD.w * BIG * 0.62,
      y: lerp(a.y, z.y, t) + arc * box.vh * 0.06,
      s: lerp(a.s, z.s, t),
      z: t < 0.5 ? 60 : 1,
      rot: -arc * 6,
    };
  });
  // 펼친 줄(아래쪽)
  const rowY = box.vh * 0.34;
  const row = gallery.cards.map((_, k) => ({ x: box.L + k * (CARD.w + GAP) * rowScale - c * dist, y: rowY, s: rowScale }));
  const cap = clamp((b - 0.35) / 0.5);

  return (
    <div ref={wrap} className="relative" style={{ height: `calc(100svh + ${Math.round(total)}px)` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* 펼친 뒤: toss.im 광고 구간처럼 옅은 회색 바탕 + 가는 격자선(메모 90) */}
        <div aria-hidden className="absolute inset-0 bg-(--color-bg-band)" style={{ opacity: clamp(b * 2) }}>
          <span className="absolute inset-y-0 w-px bg-border-default" style={{ left: box.L - 1 }} />
          <span className="absolute inset-y-0 w-px bg-border-default" style={{ left: box.L + box.CW }} />
          <span className="absolute inset-x-0 h-px bg-border-default" style={{ top: box.vh * 0.34 - 24 }} />
          <span className="absolute inset-x-0 h-px bg-border-default" style={{ top: box.vh * 0.34 + 467 * Math.min(1, (box.vh * 0.56) / 467) + 24 }} />
        </div>
        <div ref={container} className="container-layout relative h-full">
          {/* 오른쪽 목록(토스 쇼핑 구간) */}
          <div className="absolute inset-y-0 right-(--layout-gutter) w-(--feature-list-w)" style={{ opacity: 1 - clamp(b * 2.5) }}>
            <span aria-hidden className="absolute inset-y-0 -left-7 w-px bg-border-default" />
            <div
              className="absolute inset-x-0 top-(--feature-first)"
              style={{
                transform: `translateY(calc(-1 * (${pos === 0 ? "0px" : `max(0px, calc(var(--feature-step) * ${pos} - (var(--feature-active) - var(--feature-first)) * ${Math.min(1, pos)}))`})))`,
              }}
            >
              <span aria-hidden className="absolute -left-7 top-0 h-25 w-px bg-text-primary" style={{ transform: `translateY(calc(var(--feature-step) * ${pos}))` }} />
              <ol>
                {gallery.cards.map((cd, k) => (
                  <li key={cd.kind} className="absolute inset-x-0" style={{ top: `calc(var(--feature-step) * ${k})`, opacity: 0.4 + 0.6 * f[k] }} aria-current={Math.round(pos) === k ? "step" : undefined}>
                    <h3 className="flex items-center gap-2 text-title-lg text-text-primary">
                      {cd.name}
                      {cd.status !== "live" && <Chip tone="muted">준비 중</Chip>}
                    </h3>
                    <p className="mt-1 text-body-md text-text-secondary">{cd.when}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 펼친 뒤 제목 */}
          <div className="absolute left-(--layout-gutter) top-[14svh]" style={{ opacity: clamp(b * 2 - 1), transform: `translateY(${(1 - clamp(b * 2 - 1)) * 24}px)` }}>
            <h2 className="text-title-xl text-text-primary">
              <span className="block">{gallery.title[0]}</span>
              <span className="block">{gallery.title[1]}</span>
            </h2>
          </div>
        </div>

        {/* 카드: 덱(지금 카드 맨 앞, 본 카드는 맨 뒤로) → 다 같이 차례로 내려와 한 줄(메모 89) → 가로로 흐르기 */}
        {gallery.cards.map((cd, k) => {
          const bk = easeIO(clamp(b * 1.45 - k * 0.08));
          const a = stacked[k];
          const r = row[k];
          const x = lerp(a.x, r.x, bk);
          const y = lerp(a.y, r.y, bk) + Math.sin(bk * Math.PI) * box.vh * 0.1; // 아래로 쏟아졌다가 자리 잡기
          const sc = lerp(a.s, r.s, bk);
          const cp = b > 0 ? cap : 0;
          return (
            <div
              key={cd.kind}
              className="absolute left-0 top-0 origin-top-left overflow-hidden rounded-3xl shadow-[var(--shadow-card)]"
              style={{
                transform: `translate(${x}px, ${y}px) scale(${sc}) rotate(${a.rot * (1 - bk)}deg)`,
                zIndex: b > 0 ? 100 + k : a.z,
                height: `calc(var(--ad-card-h) - (var(--card-caption-h) - var(--spacing) * 3) * ${1 - cp})`,
              }}
              aria-hidden={b < 1 && Math.round(pos) % n !== k}
            >
              <ChartCard c={cd} cap={cp} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Static() {
  return (
    <div className="py-(--section-y)">
      <div className="container-layout">
        <Reveal as="h2" className="text-title-xl text-text-primary">
          <span className="block">{gallery.title[0]}</span>
          <span className="block">{gallery.title[1]}</span>
        </Reveal>
      </div>
      <ul className="container-layout mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
        {gallery.cards.map((c) => (
          <li key={c.kind} className="snap-start">
            <ChartCard c={c} className="bg-bg-secondary" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChartShowcase() {
  return (
    <section id="charts" data-section="ChartShowcase" data-header="light" aria-label="지원하는 차트 유형" className="relative z-10 bg-bg-primary md:-mt-(--story-overlap)">
      <div className="hidden lg:block">
        <Pinned />
      </div>
      <div className="lg:hidden">
        <Static />
      </div>
    </section>
  );
}
