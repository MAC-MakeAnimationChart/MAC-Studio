"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Reveal — 토스 웹 섹션 제목 등장(흐림·투명·아래 → 선명하게 제자리)
 * 화면에 들어오면 한 번만 재생해요. 움직임 줄이기 설정이면 바로 보여요.
 * delay: 같은 묶음 안에서 순서대로 나오게 할 때(라벨 0 → 제목 80 → 설명 160ms)
 */
type Tag = "div" | "h1" | "h2" | "h3" | "p" | "span";

export function Reveal({
  as = "div",
  delay = 0,
  className = "",
  children,
}: {
  as?: Tag;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute("data-shown", "");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const As = as as "div"; // 태그만 바뀌고 속성은 같아요(ref 타입을 하나로 맞춰요)
  return (
    <As ref={ref as React.RefObject<HTMLDivElement>} className={`reveal ${className}`} style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}>
      {children}
    </As>
  );
}
