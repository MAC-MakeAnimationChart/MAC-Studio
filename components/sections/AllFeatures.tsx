"use client";

import { motion, useMotionValue, useScroll } from "motion/react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EditorScreen, FoldersScreen, GuestScreen } from "@/components/mock/AppScreens";
import { Eyebrow } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { allFeatures } from "@/content/home";

/**
 * AllFeatures — 토스 웹 결제 구간("함께 매출을 만드는 든든한 비즈니스 파트너로서")과 같은 구조(toss.im 실측)
 * - 제목: 단어마다 흐림 16px · 아래 24px · 투명 → 제자리
 * - 오른쪽 큰 화면(1000×650 · 모서리 32 · 원근 3200px): 구간이 고정되면 뒤로 46.6° 누운 채 아래에서 올라와
 *   950px 스크롤 동안 일정한 속도로 바로 서요. 그 뒤로는 화면이 따라오고(고정), 왼쪽 항목이 지나갈 때마다 화면이 바뀌어요.
 * - 왼쪽 항목: 지금 항목 투명도 1 · 나머지 0.3, 제목 20/700 · 설명 16 · 간격 12
 */
const SCREENS = [() => <EditorScreen />, () => <FoldersScreen />, () => <EditorScreen dark />, () => <GuestScreen />];
const TILT = { rx: 46.6, ry: 5.2, scale: 1.517, x: -0.1125, y: 0.618 }; // x: 화면 폭 비율, y: 화면 높이 비율

/** 1000×650 화면 목업을 칸 폭에 맞춰 통째로 줄여요(스크린샷처럼 비율 유지) */
function ScaledScreen({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--screen-base-w")) || 1000;
    const ro = new ResizeObserver(() => setK(el.clientWidth / base));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div className="h-(--screen-base-h) w-(--screen-base-w) origin-top-left" style={{ transform: `scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

function WordTitle({ lines }: { lines: readonly string[] }) {
  let k = 0;
  return (
    <h2 className="text-display-lg text-text-primary">
      {lines.map((l) => (
        <span key={l} className="block">
          {l.split(" ").map((w, i, arr) => (
            <Reveal key={w + i} as="span" delay={k++ * 80} className="inline-block">
              {w}
              {i < arr.length - 1 ? " " : ""}
            </Reveal>
          ))}
        </span>
      ))}
    </h2>
  );
}

function PinnedFeatures() {
  const wrap = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(-1);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const rx = useMotionValue(TILT.rx);
  const ry = useMotionValue(TILT.ry);
  const sc = useMotionValue(TILT.scale);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);

  // 고정된 뒤 처음 950px: 누운 화면이 일정한 속도로 바로 서요
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const tiltPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--feature-tilt")) || 950;
    const update = () => {
      const scrolled = scrollYProgress.get() * Math.max(1, el.offsetHeight - window.innerHeight);
      const k = Math.min(1, Math.max(0, scrolled / tiltPx()));
      const r = 1 - k;
      rx.set(TILT.rx * r);
      ry.set(TILT.ry * r);
      sc.set(1 + (TILT.scale - 1) * r);
      tx.set(TILT.x * window.innerWidth * r);
      ty.set(TILT.y * window.innerHeight * r);
    };
    update();
    const off = scrollYProgress.on("change", update);
    window.addEventListener("resize", update);
    return () => {
      off();
      window.removeEventListener("resize", update);
    };
  }, [scrollYProgress, rx, ry, sc, tx, ty]);

  // 화면 가운데를 지나는 항목이 '지금' 항목
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    const onScroll = () => {
      const first = items.current[0];
      if (first && first.getBoundingClientRect().top > window.innerHeight * 0.55) setActive(-1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={wrap} className="relative">
      {/* 따라오는 화면 */}
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="container-layout relative h-full">
          <motion.div
            style={{ rotateX: rx, rotateY: ry, scale: sc, x: tx, y: ty, transformPerspective: 3200 }}
            className="absolute left-[33.7%] top-[calc((100svh-var(--screen-h))/2)] h-(--screen-h) w-(--screen-w) overflow-hidden rounded-2xl border border-border-default bg-bg-primary"
          >
            {SCREENS.map((S, k) => (
              <div key={k} className="absolute inset-0 transition-opacity duration-500 ease-[var(--ease-out-soft)]" style={{ opacity: active + 1 === k ? 1 : 0 }} aria-hidden={active + 1 !== k}>
                <ScaledScreen>
                  <S />
                </ScaledScreen>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* 글자: 화면 위로 흘러가요 */}
      <div className="container-layout relative -mt-[100svh]">
        <div className="pt-[14svh]">
          <Eyebrow>{allFeatures.eyebrow}</Eyebrow>
          <div className="mt-5">
            <WordTitle lines={allFeatures.title} />
          </div>
        </div>
        <div className="h-(--feature-tilt)" aria-hidden />
        <ol className="max-w-measure-xs pb-[30svh]">
          {allFeatures.items.map((it, k) => (
            <li
              key={it.key}
              ref={(el) => {
                items.current[k] = el;
              }}
              data-i={k}
              className="flex min-h-[70svh] flex-col justify-center gap-3 transition-opacity duration-500"
              style={{ opacity: active === k ? 1 : 0.3 }}
            >
              <h3 className="text-title-md text-text-primary">{it.title}</h3>
              <p className="whitespace-pre-line text-body-md text-text-secondary">{it.desc}</p>
              <Link href={it.link.href} className="mt-1 inline-flex h-(--control-sm) w-fit items-center rounded-pill bg-bg-control-subtle px-3 text-caption font-semibold text-text-primary hover:bg-grey-200">
                {it.link.label}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function StaticFeatures() {
  return (
    <div className="container-layout py-(--section-y)">
      <Eyebrow>{allFeatures.eyebrow}</Eyebrow>
      <div className="mt-5">
        <WordTitle lines={allFeatures.title} />
      </div>
      <ol className="mt-12 flex flex-col gap-14">
        {allFeatures.items.map((it, k) => {
          const S = SCREENS[k + 1];
          return (
            <li key={it.key} className="flex flex-col gap-3">
              <div className="relative aspect-[1000/650] overflow-hidden rounded-xl border border-border-default">
                <ScaledScreen>
                  <S />
                </ScaledScreen>
              </div>
              <h3 className="mt-2 text-title-md text-text-primary">{it.title}</h3>
              <p className="whitespace-pre-line text-body-md text-text-secondary">{it.desc}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function AllFeatures() {
  return (
    <section data-section="AllFeatures" data-header="light" className="bg-bg-primary">
      <div className="hidden lg:block">
        <PinnedFeatures />
      </div>
      <div className="lg:hidden">
        <StaticFeatures />
      </div>
    </section>
  );
}
