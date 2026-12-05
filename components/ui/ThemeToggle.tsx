"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { themeWords as w } from "@/content/common";

/**
 * ThemeToggle — 화면 모드(라이트 모드 · 다크 모드) 바꾸기 버튼(12/01). 이름은 content/common themeWords.
 * - html[data-theme]를 바꾸고 고른 값을 이 기기에 기억해요(localStorage 'mac-theme', 실패해도 화면은 정상).
 * - 첫 화면은 낮 모드. 고른 적이 있으면 그 모드로 열려요(깜빡임 없이 — app/layout.tsx 머리 스크립트).
 * - 한 화면에 버튼이 여러 개여도(헤더 · 편집 툴) html 속성을 지켜봐서 아이콘이 같이 바뀌어요.
 * - 아이콘만 있는 버튼이라 aria-label에 '무엇으로 바뀌는지'를 적어요. 누르는 칸 40px(--control-nav).
 */
export const THEME_KEY = "mac-theme";
type Theme = "light" | "dark";

/**
 * variant
 *  - icon(기본): 아이콘 하나 — 누르면 반대 모드로(헤더)
 *  - segmented: 낮 · 밤 두 칸(편집 툴 왼쪽 판 아래, 메모 223) — 지금 모드 칸이 흰 면으로 떠 있어요
 */
export function ThemeToggle({ inverse = false, variant = "icon", className = "" }: { inverse?: boolean; variant?: "icon" | "segmented"; className?: string }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const el = document.documentElement;
    const read = () => setTheme(el.dataset.theme === "dark" ? "dark" : "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  const flip = (to?: Theme) => {
    const el = document.documentElement;
    const next: Theme = to ?? (theme === "dark" ? "light" : "dark");
    if (next === theme) return;
    el.classList.add("theme-switching");
    el.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    window.setTimeout(() => el.classList.remove("theme-switching"), 320);
  };

  const dark = theme === "dark";
  if (variant === "segmented")
    return (
      <div role="group" aria-label={w.change} className={`grid grid-cols-2 gap-1 rounded-md bg-(--color-canvas) p-1 ${className}`}>
        {(
          [
            ["light", "sun", w.light],
            ["dark", "moon", w.dark],
          ] as const
        ).map(([key, icon, label]) => {
          const on = theme === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              aria-label={label}
              title={label}
              onClick={() => flip(key)}
              className={`inline-flex h-(--control-sm) items-center justify-center gap-1.5 rounded-sm text-body-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-400 ${
                on ? "bg-bg-primary font-bold text-text-primary" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {/* 메모 258: 글자 없이 아이콘 버튼만(이름은 화면 읽기용 aria-label) */}
              <Icon name={icon} size={16} />
            </button>
          );
        })}
      </div>
    );
  return (
    <button
      type="button"
      onClick={() => flip()}
      aria-label={dark ? w.toLight : w.toDark}
      title={dark ? w.light : w.dark}
      className={`inline-flex size-(--control-nav) shrink-0 items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
        inverse ? "hover:bg-bg-control-subtle-inverse" : "hover:bg-bg-control-subtle"
      } ${className}`}
    >
      <Icon name={dark ? "sun" : "moon"} size={20} />
    </button>
  );
}
