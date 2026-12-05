"use client";

import { useEffect, useRef } from "react";

/**
 * FinalCta(하단) — 핀 577375614741851061(Yieldland) 유리 타일 장면을 그대로 다시 만든 그림 한 장(후속 요청: "레퍼런스처럼 완전 똑같이").
 * 메모 118: Blender 렌더가 플라스틱처럼 보여 → 레퍼런스 원본을 넣어 GPT 이미지(Codex)로 같은 화풍으로 다시 그렸어요(가운데 로고 자리 = 보라 막대 차트, 글자·로고 없음).
 * 글·버튼 블록은 뺐어요. 위쪽은 FAQ에서 내려오는 보라 하늘과 이어지게 그림 위 가장자리를 길게 흐려 섞고(마스크),
 * 아래쪽도 푸터 보라로 스며들어요. 스크롤하면 그림이 아주 천천히 다가와요(차트 카드 구간과 같은 느린 속도).
 * 원본: ~/mac-web-assets-src/cta/gen/cta_a.png(프롬프트 prompt.txt) → public/cta/tiles-*.webp. 이전 Blender 렌더는 cta/tiles2.py · out/에 남겨 뒀어요.
 */
export function FinalCta() {
  const sec = useRef<HTMLElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const s = sec.current;
    const im = img.current;
    if (!s || !im || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const r = s.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))); // 섹션이 들어와서 나갈 때까지 0 → 1
      im.style.transform = `translate3d(0, ${(0.5 - p) * 6}%, 0) scale(${1.1 - 0.08 * p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sec} data-section="FinalCta" data-header="light" aria-hidden className="cta-tiles relative h-(--cta-h) overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- 크기별 webp를 직접 내보냈어요 */}
      <img
        ref={img}
        src="/cta/tiles-1536.webp"
        srcSet="/cta/tiles-1024.webp 1024w, /cta/tiles-1536.webp 1536w"
        sizes="100vw"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 size-full object-cover will-change-transform"
      />
    </section>
  );
}
