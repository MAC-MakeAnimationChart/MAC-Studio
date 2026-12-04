"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";

// Scroll distance (px) past the top of `ref`, clamped to 0..max, and the viewport height.
// One passive listener + requestAnimationFrame; no animation library.
export function useScrollPx(ref: RefObject<HTMLElement | null>, max: number) {
  const [state, setState] = useState({ px: 0, vh: 900 });
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const px = Math.min(max, Math.max(0, window.scrollY - top));
      setState((s) =>
        s.px === px && s.vh === window.innerHeight
          ? s
          : { px, vh: window.innerHeight },
      );
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref, max]);
  return state;
}

const QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
// true on desktop widths when the person has not asked for reduced motion; false on the server,
// so the server HTML is the plain stacked layout that also works without scripts.
export function useScenes() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const seg = (v: number, a: number, b: number) =>
  clamp((v - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const easeIO = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
