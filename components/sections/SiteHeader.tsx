"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/ui/Icon";
import { header, nav } from "@/content/home";
import { useSession } from "@/lib/session";

/**
 * SiteHeader — 토스 웹(toss.im) 헤더 구조·동작
 * - 높이 64(모바일 56) · 로고 왼쪽 1/4 · 메뉴 가운데 · 오른쪽 글자 버튼 + 연한 버튼
 * - 맨 위: 투명 / 아래로 스크롤: 위로 숨음 / 위로 스크롤: 반투명 흐림 바탕과 함께 나타남
 * - 바탕·글자색은 헤더 아래 섹션의 data-header(dark|light)를 따라요
 */

/** 글자가 한 자씩 위로 빠지고 아래에서 올라오는 버튼 글자 */
function RollText({ text }: { text: string }) {
  const chars = Array.from(text);
  return (
    <span className="roll" aria-hidden>
      {[0, 1].map((layer) => (
        <span key={layer} className="roll-layer">
          {chars.map((ch, i) => (
            <span key={i} className="roll-ch" style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function SiteHeader() {
  const path = usePathname();
  const { session } = useSession();
  const account = session ? header.mypage : header.login;
  // 하위 페이지는 흰 바탕에서 시작해요 — 첫 화면부터 밝은 헤더(글자가 흰 바탕에 묻히지 않게)
  const [theme, setTheme] = useState<"dark" | "light">(path === "/" ? "dark" : "light");
  const isCurrent = (href: string) => href !== "/" && (path === href || path.startsWith(`${href}/`));
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    let lastY = window.scrollY;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64;
      const dy = y - lastY;
      if (Math.abs(dy) > 4) {
        setHidden(dy > 0 && y > h);
        lastY = y;
      }
      setAtTop(y < 4);
      const probe = h / 2;
      let t: "dark" | "light" = "light";
      document.querySelectorAll<HTMLElement>("[data-header]").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) t = (s.dataset.header as "dark" | "light") ?? "light";
      });
      setTheme(t);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const dark = theme === "dark" && !open;
  const surface = open
    ? "bg-bg-primary"
    : atTop
      ? "bg-transparent"
      : dark
        ? "bg-bg-header-inverse backdrop-blur-header-inverse"
        : "bg-bg-header backdrop-blur-header";
  const textColor = dark ? "text-text-nav-inverse" : "text-text-nav";

  return (
    <header
      data-section="SiteHeader"
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,backdrop-filter] duration-500 ease-[var(--ease-out-soft)] ${surface}`}
      style={{ transform: hidden && !open ? "translateY(-100%)" : "none" }}
    >
      <nav aria-label="주 메뉴" className={`container-layout relative flex h-(--header-h) items-center gap-6 ${textColor}`}>
        <div className="flex h-full w-1/4 items-center">
          <Link href="/" aria-label="MAC 홈" className="inline-flex">
            <Logo color={dark ? "dark" : "color"} className="h-(--logo-h) w-auto" />
          </Link>
        </div>

        <div className="flex h-full flex-1 items-stretch justify-end">
          <ul className="nav-menu absolute left-1/2 top-1/2 hidden h-full -translate-x-1/2 -translate-y-1/2 items-stretch gap-8 lg:flex">
            {nav.map((n) => (
              <li key={n.label} className="flex">
                <Link href={n.href} aria-label={n.label} aria-current={isCurrent(n.href) ? "page" : undefined} className="nav-item flex h-full items-center text-body-md font-medium">
                  <span className="nav-label" data-text={n.label}>
                    {n.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-2 self-center lg:flex">
            {/* 로그인하면 '로그인' 자리에 '마이페이지'(lib/session 예시 로그인) */}
            <Link href={account.href} aria-current={isCurrent(account.href) ? "page" : undefined} className="inline-flex h-(--control-nav) items-center px-3 text-body-md font-medium aria-[current=page]:font-semibold">
              {account.label}
            </Link>
            <Link
              href={header.cta.href}
              aria-label={header.cta.label}
              className={`roll-btn inline-flex h-(--control-nav) items-center overflow-hidden rounded-md px-3 text-body-md font-medium ${
                dark ? "bg-bg-control-subtle-inverse" : "bg-bg-control-subtle"
              }`}
            >
              <RollText text={header.cta.label} />
            </Link>
          </div>

          {/* QA L-01: 모바일 첫 화면에서도 바로 보이는 시작 버튼(히어로 안의 버튼은 스크롤해야 나타나요) */}
          <Link
            href={header.cta.href}
            className={`ml-auto inline-flex h-(--control-nav) items-center self-center rounded-md px-3 text-body-sm font-semibold lg:hidden ${
              dark ? "bg-bg-control-subtle-inverse" : "bg-bg-control-subtle"
            }`}
          >
            {header.cta.label}
          </Link>
          {/* 메모 225: 밤낮 바꾸기는 편집 툴 안에만 */}
          <button
            type="button"
            className="-mr-3 ml-1 inline-flex size-(--control-md) items-center justify-center self-center rounded-sm lg:hidden"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} size={24} />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="h-[calc(100svh-var(--header-h))] overflow-y-auto bg-bg-primary lg:hidden">
          <ul className="container-layout flex flex-col pb-8 pt-2">
            {nav.map((n) => (
              <li key={n.label}>
                <Link href={n.href} onClick={() => setOpen(false)} aria-current={isCurrent(n.href) ? "page" : undefined} className="block py-4 text-title-sm text-text-primary aria-[current=page]:text-text-brand">
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 flex gap-2">
              <Link
                href={account.href}
                onClick={() => setOpen(false)}
                className="inline-flex h-(--control-lg) flex-1 items-center justify-center rounded-md bg-bg-control-subtle text-body-md font-medium text-text-primary"
              >
                {account.label}
              </Link>
              <Link
                href={header.cta.href}
                className="inline-flex h-(--control-lg) flex-1 items-center justify-center rounded-md bg-bg-brand text-body-md font-semibold text-text-on-brand"
              >
                {header.cta.label}
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
