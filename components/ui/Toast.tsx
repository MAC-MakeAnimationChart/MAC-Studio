"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { Toaster as Sonner } from "sonner";

/**
 * Toaster — 역할: 화면을 막지 않는 짧은 알림(저장 동기화 실패, 비밀번호 변경 완료, 탈퇴 완료).
 * 화면에 한 번만 둬요(app/layout.tsx). 알림을 띄우는 쪽은 sonner의 `toast()`를 그대로 불러요(팀 코드).
 * - 색 · 테두리 · 둥글기 · 그림자 · 글꼴은 디자인 토큰(bg-primary, text-primary, border-default, radius-md,
 *   shadow-float, font-sans). 다크 모드는 <html data-theme>(ThemeToggle)를 따라가요.
 * - 자리: 왼쪽 아래(헤더 버튼 · 편집 툴 오른쪽 판과 겹치지 않게), 휴대폰은 가로 꽉 차게.
 * - 같은 알림이 반복되면 쌓이지 않게 부르는 쪽에서 `id`를 고정해요. 성공은 짧게(3초), 오류는 길게.
 * MAC-Studio에서 추가(12/05) — 디자이너 원본(mac-web)에는 아직 없는 부품이에요.
 */
const subscribeTheme = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const readTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function Toaster() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as const);
  return (
    <Sonner
      theme={theme}
      position="bottom-left"
      closeButton
      visibleToasts={2}
      duration={3000}
      offset={{ bottom: 20, left: 16 }}
      mobileOffset={{ bottom: 12, left: 12, right: 12 }}
      toastOptions={{ classNames: { toast: "mac-toast", actionButton: "mac-toast-action", closeButton: "mac-toast-close" } }}
      style={
        {
          "--normal-bg": "var(--color-bg-primary)",
          "--normal-text": "var(--color-text-primary)",
          "--normal-border": "var(--color-border-default)",
          "--border-radius": "var(--radius-md)",
          fontFamily: "var(--font-sans)",
        } as CSSProperties
      }
    />
  );
}
