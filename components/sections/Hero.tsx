"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HERO_BAR_HI, HERO_MOCK, HeroAppMock } from "@/components/mock/HeroAppMock";
import { Button } from "@/components/ui/Button";
import { hero } from "@/content/home";
import { STORY_LINES } from "@/lib/lines";

/**
 * Hero — 가운데 제목 + 서비스 화면 목업(메모 115, 핀 890164682609421741 구성) → 보라 하늘 → 막대가 세로선으로(동전 연출은 뺐어요).
 * 진입: 흰 바탕에 가운데 제목, 그 아래 앱 창(HeroAppMock)만 보여요. 보라 화면은 창 바로 뒤에 같은 크기로 숨어 있어요.
 * 스크롤 0~571px(당근 실측 속도): 보라 화면이 창 뒤에서 화면 가득 펼쳐지고, 창 테두리는 흰색 → 반투명 유리로.
 *   흰 제목이 위로 빠지고(286~571) 두 번째 문장이 아래에서 올라와요(429~1000). 창은 문장 높이만큼 내려가요.
 * 그다음 창이 문장과 함께 페이지처럼 위로 끝까지 스크롤돼요(1000~1500, 스크롤한 만큼 그대로).
 * 끝: 창 속 막대 차트의 막대 8개가 그 자리에서 떠올라 가늘어지며 흰 세로선이 되고(스토리 첫 장면의 세로선 자리),
 *   위에서 아래로 그어지는 만큼 보라 화면도 위에서부터 걷혀 뒤에 깔린 스토리가 드러나요.
 */
export const HERO_PX = {
  expand: 571, // 보라 화면이 펼쳐지는 거리(당근 실측: 선형)
  titleOut: [286, 571] as const,
  textIn: [429, 1000] as const,
  // 후속 요청: 보라 화면이 된 뒤 → 창(UI)이 페이지처럼 위로 끝까지 한 번 스크롤되고 → 그다음 막대가 선으로
  uiScroll: [1000, 1500] as const, // 스크롤한 만큼 그대로(선형) 창과 문장이 함께 올라가요
  textOut: [1150, 1400] as const,
  rise: [1650, 1950] as const, // 막대가 떠올라 가늘어지며 선 자리로(막대마다 18px씩 늦게)
  uiOut: [1750, 2150] as const, // 창은 막대가 떠난 뒤 아래로 빠지며 흐려져요
  draw: [1900, 2350] as const, // 위에서 아래로 선이 그어지고 보라 화면도 위에서부터 걷혀요
  pin: 2400,
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, [a, b]: readonly [number, number]) => clamp((v - a) / (b - a));
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function useRotation(n: number) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setI((cur) => {
        setPrev(cur);
        return (cur + 1) % n;
      });
    }, 2600);
    return () => clearInterval(id);
  }, [n]);
  return { i, prev };
}

function RotatingWord({ words, i, prev, tone }: { words: readonly string[]; i: number; prev: number | null; tone: "dark" | "light" }) {
  const [w, setW] = useState<number | undefined>(undefined);
  const measure = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = measure.current;
    if (!el) return;
    const update = () => setW(el.getBoundingClientRect().width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    document.fonts?.ready.then(update);
    return () => ro.disconnect();
  }, [i]);

  const color = tone === "dark" ? "text-text-brand" : "text-text-on-inverse";
  return (
    <span className="relative inline-block whitespace-nowrap align-baseline transition-[width] duration-500 ease-[var(--ease-out-soft)]" style={{ width: w }}>
      <span ref={measure} className="invisible absolute left-0 top-0 whitespace-nowrap" aria-hidden>
        {words[i]}
      </span>
      <span className="sr-only">{words[i]}</span>
      {prev !== null && (
        <span key={`p${prev}-${i}`} className={`absolute left-0 top-0 whitespace-nowrap ${color}`} aria-hidden>
          {Array.from(words[prev]).map((ch, k) => (
            <span key={k} className="hero-letter-out inline-block" style={{ animationDelay: `${k * 45}ms` }}>
              {ch === " " ? "\u00a0" : ch}
            </span>
          ))}
        </span>
      )}
      <span key={`c${i}`} className={`relative whitespace-nowrap ${color}`} aria-hidden>
        {Array.from(words[i]).map((ch, k) => (
          <span key={k} className={`${prev === null ? "" : "hero-letter-in"} inline-block`} style={{ animationDelay: `${120 + k * 55}ms` }}>
            {ch === " " ? "\u00a0" : ch}
          </span>
        ))}
      </span>
    </span>
  );
}

function Title({ tone, rot, as: As = "h1" }: { tone: "dark" | "light"; rot: { i: number; prev: number | null }; as?: "h1" | "p" }) {
  return (
    <As className={`text-center text-display-lg ${tone === "dark" ? "text-text-primary" : "text-text-on-inverse"}`}>
      <span className="block">
        <span className="hero-rise inline-block" style={{ animationDelay: "150ms" }}>
          <RotatingWord words={hero.rotating} i={rot.i} prev={rot.prev} tone={tone} />
        </span>
        <span className="hero-rise inline-block" style={{ animationDelay: "250ms" }}>
          {hero.titleAfter}
        </span>
      </span>
      <span className="block">
        <span className="hero-rise inline-block" style={{ animationDelay: "350ms" }}>
          {hero.titleLine2}
        </span>
      </span>
    </As>
  );
}

export function Hero() {
  const sec = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const secondRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const barEls = useRef<(HTMLSpanElement | null)[]>([]);
  const lineEls = useRef<(HTMLSpanElement | null)[]>([]);
  const [px, setPx] = useState(0);
  const [vh, setVh] = useState(900);
  const [box, setBox] = useState({ top: 354, extra: 88, header: 64, vw: 1440 });
  const rot = useRotation(hero.rotating.length);

  useLayoutEffect(() => {
    const measure = () => {
      const t = titleRef.current;
      const s2 = secondRef.current;
      const stage = stageRef.current;
      if (!t || !stage) return;
      const cs = getComputedStyle(document.documentElement);
      const tr = t.getBoundingClientRect();
      const st = stage.getBoundingClientRect();
      setBox({
        top: tr.bottom - st.top + (parseFloat(cs.getPropertyValue("--hero-card-gap")) || 60),
        extra: s2 ? Math.max(0, s2.offsetHeight - t.offsetHeight) : 88, // 두 번째 문장(+버튼)이 제목보다 긴 만큼 창이 내려가요
        header: parseFloat(cs.getPropertyValue("--header-h")) || 64,
        vw: st.width,
      });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const s = sec.current;
        if (!s) return;
        setPx(Math.min(HERO_PX.pin, Math.max(0, window.scrollY - s.offsetTop)));
        setVh(window.innerHeight);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // 창(목업) 자리: 가운데, 제목 아래 60px. 화면 폭 84%까지 통째로 줄여요
  const uiScale = Math.min(1, (box.vw * 0.84) / (HERO_MOCK.w + 16));
  const uiW = (HERO_MOCK.w + 16) * uiScale;
  const uiLeft = (box.vw - uiW) / 2;
  const tIn = seg(px, HERO_PX.textIn);
  const inE = 1 - (1 - tIn) * (1 - tIn); // ease-out(당근 실측)
  const kOut = easeIO(seg(px, HERO_PX.uiOut));
  const uiH0 = (HERO_MOCK.h + 16) * uiScale;
  const uiTopBase = box.top + box.extra * inE;
  // 창 끝(아래)이 화면 아래 48px에 올 때까지 위로 스크롤(창이 화면보다 작으면 그 자리)
  const scrollBy = Math.max(0, uiTopBase - Math.max(box.header + 24, vh - 48 - uiH0)) * seg(px, HERO_PX.uiScroll);
  const uiTop = uiTopBase - scrollBy + kOut * vh * 0.6;
  const uiOp = 1 - seg(px, [HERO_PX.uiOut[0] + 80, HERO_PX.uiOut[1]]);

  // 보라 화면: 처음엔 창 바로 뒤(창보다 2px 안쪽, 같은 모서리)에 숨어 있다가 스크롤하면 화면 가득 펼쳐져요
  const e = clamp(px / HERO_PX.expand);
  const wipe = easeIO(seg(px, [HERO_PX.draw[0] + 80, HERO_PX.draw[1] + 50])) * vh;
  const r0 = HERO_MOCK.frameR * uiScale;
  const top = Math.max(lerp(box.top + 2, 0, e), wipe);
  const side = lerp(uiLeft + 2, 0, e);
  const r = lerp(r0, 0, e);
  // 아래도 창 크기까지만(모바일처럼 창이 화면 안에서 끝나면 그 아래로 보라가 비치지 않게)
  const bottom = lerp(Math.max(vh - (box.top + uiH0) + 2, -r0), 0, e);
  const clip = `inset(${top}px ${side}px ${bottom}px round ${r}px)`;
  const o1 = seg(px, HERO_PX.titleOut);
  const tOut = seg(px, HERO_PX.textOut);
  const o2 = inE * (1 - tOut);
  const y2 = 24 * (1 - tIn) * (1 - tIn) - scrollBy; // 문장도 창과 함께 위로 스크롤돼요
  const headerDark = top < box.header;
  const titleOp = 1 - clamp((px - HERO_PX.expand) / 120);
  // 창 테: 흰 바탕에선 불투명 흰 테 + 옅은 회색 선 → 보라 위에선 반투명 유리 테 + 흰 선
  const frame = {
    background: `color-mix(in oklab, var(--color-bg-primary) ${Math.round(lerp(100, 14, e))}%, transparent)`,
    borderColor: `color-mix(in oklab, var(--color-border-on-inverse) ${Math.round(e * 100)}%, var(--color-border-default))`,
  };

  // 막대 → 세로선: 창 속 막대의 지금 자리에서 떠올라 가늘어지며 STORY_LINES 자리 위쪽에 짧게 매달렸다가, 위에서 아래로 그어져요
  useLayoutEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const sr = st.getBoundingClientRect();
    const W = sr.width;
    const H = sr.height;
    barEls.current.forEach((bar, i) => {
      const line = lineEls.current[i];
      if (!bar || !line) return;
      const kr = easeIO(seg(px, [HERO_PX.rise[0] + i * 18, HERO_PX.rise[1] + i * 18]));
      const kd = easeIO(seg(px, [HERO_PX.draw[0] + i * 26, HERO_PX.draw[1] - (7 - i) * 10]));
      if (kr <= 0) {
        bar.style.visibility = "visible";
        line.style.visibility = "hidden";
        return;
      }
      bar.style.visibility = "hidden";
      const b = bar.getBoundingClientRect();
      const stub = H * 0.12;
      const cx = lerp(b.left - sr.left + b.width / 2, (STORY_LINES[i] / 100) * W, kr);
      const w = lerp(b.width, 1.5, kr);
      const y0 = lerp(b.top - sr.top, 0, kr);
      const y1 = lerp(lerp(b.bottom - sr.top, stub, kr), H, kd);
      line.style.visibility = "visible";
      line.style.transform = `translate3d(${cx - w / 2}px, ${y0}px, 0)`;
      line.style.width = `${w}px`;
      line.style.height = `${Math.max(0, y1 - y0)}px`;
      line.style.borderRadius = `${lerp(b.width / 2, 0, kr)}px ${lerp(b.width / 2, 0, kr)}px 0 0`;
      const base = i === HERO_BAR_HI ? "var(--color-chart-1)" : "var(--color-grey-200)";
      line.style.background = `color-mix(in oklab, var(--color-bg-primary) ${Math.round(kr * 100)}%, ${base})`; // 창 밖 보라 위에선 흰 선
    });
  }, [px, vh, box]);

  return (
    <section ref={sec} data-section="Hero" data-header="light" className="relative z-10" style={{ height: `calc(100svh + ${HERO_PX.pin}px)` }}>
      <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
        {/* 흰 바탕: 가운데 제목 */}
        <div className="hero-top container-layout" style={{ opacity: titleOp }}>
          <div ref={titleRef} className="mx-auto w-fit">
            <Title tone="dark" rot={rot} />
          </div>
        </div>

        {/* 보라 화면: 하늘 + 흰 제목 사본 + 두 번째 문장 */}
        <div className="hero-sky absolute inset-0 overflow-hidden" style={{ clipPath: clip, WebkitClipPath: clip }}>
          <div aria-hidden className="hero-top container-layout pointer-events-none absolute inset-x-0 top-0" style={{ opacity: 1 - o1, transform: `translateY(${-24 * o1}px)` }}>
            <div className="mx-auto w-fit">
              <Title tone="light" rot={rot} as="p" />
            </div>
          </div>
          <div className="hero-top container-layout absolute inset-x-0 top-0" style={{ opacity: o2, transform: `translateY(${y2}px)`, pointerEvents: o2 > 0.5 ? "auto" : "none" }} aria-hidden={o2 < 0.5}>
            <div ref={secondRef} className="mx-auto w-fit text-center">
              <p className="text-display-lg text-text-on-inverse">
                {hero.second.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button href={hero.primary.href} variant="inverse" size="lg" tabIndex={o2 > 0.5 ? undefined : -1}>
                  {hero.primary.label}
                </Button>
                <Button href={hero.secondary.href} variant="subtle-inverse" size="lg" tabIndex={o2 > 0.5 ? undefined : -1}>
                  {hero.secondary.label}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* 서비스 화면 목업(메모 115) */}
        <div
          className="pointer-events-none absolute left-0 top-0 origin-top-left"
          style={{ transform: `translate3d(${uiLeft}px, ${uiTop}px, 0) scale(${uiScale})`, opacity: uiOp, visibility: uiOp > 0 ? "visible" : "hidden" }}
        >
          <HeroAppMock frame={frame} barRef={(i) => (el) => void (barEls.current[i] = el)} />
        </div>

        {/* 막대 → 세로선(보라 화면과 같이 위에서부터 걷혀요) */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}>
          {STORY_LINES.map((_, i) => (
            <span key={i} ref={(el) => void (lineEls.current[i] = el)} className="absolute left-0 top-0 block" style={{ visibility: "hidden" }} />
          ))}
        </div>

        {/* 헤더 색: 보라 화면이 헤더 밑을 채우는 동안 흰 글자 */}
        <div aria-hidden data-header={headerDark ? "dark" : "light"} className="pointer-events-none absolute inset-x-0 top-0 h-(--header-h)" />
      </div>
    </section>
  );
}
