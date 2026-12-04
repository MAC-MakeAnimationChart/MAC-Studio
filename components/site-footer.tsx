"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo, WORDMARK } from "@/components/brand/logo";
import { COMPANY } from "@/lib/company";

const link =
  "text-[color:var(--c-text-4a5272)] transition hover:text-[color:var(--c-text-0c1b4c)]";

const COLUMNS = [
  {
    title: "MAC",
    links: [
      { label: "홈", href: "/" },
      { label: "스튜디오", href: "/studio" },
      { label: "차트 목록", href: "/charts" },
      { label: "데이터 형식", href: "/guide" },
      { label: "이용 안내", href: "/usage" },
    ],
  },
  {
    title: "계정",
    links: [
      { label: "로그인", href: "/login" },
      { label: "회원가입", href: "/signup" },
      { label: "마이페이지", href: "/mypage" },
    ],
  },
  {
    title: "정책",
    links: [
      { label: "이용약관", href: "/terms" },
      { label: "개인정보처리방침", href: "/privacy" },
    ],
  },
];

const FORMATS = ["CSV", "XLSX", "JPG", "PNG", "TIFF"];

export function SiteFooter() {
  const pathname = usePathname();
  // The editor and loading screens are exactly one screen tall on desktop, so no footer there.
  if (pathname.startsWith("/auth/")) return null;
  const fullScreen =
    pathname === "/studio/editor" || pathname === "/studio/loading";

  const rows = [
    ["대표", COMPANY.ceo],
    ["사업자등록번호", COMPANY.businessNumber],
    ["통신판매업 신고번호", COMPANY.mailOrderNumber],
    ["주소", COMPANY.address],
    ["이메일", COMPANY.email],
    ["전화", COMPANY.phone],
  ].filter(([, value]) => value);

  return (
    <footer
      className={`border-t border-[color:var(--c-border-e3e6f0)] bg-[linear-gradient(180deg,var(--c-bg-ffffff)_0%,var(--c-bg-fafafc)_100%)] ${fullScreen ? "lg:hidden" : ""}`}
    >
      <div className="mx-auto max-w-[1200px] px-5 py-12 text-[13px] leading-[1.8] text-[color:var(--c-text-7b8497)] sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Logo className="h-7 w-auto" />
            <p className="mt-5 text-[18px] font-semibold leading-snug tracking-[-0.02em]">
              <span className="text-[color:var(--c-text-7b8497)]">
                CSV·엑셀 파일을 차트로 만들고,
              </span>
              <br />
              <span className="text-[color:var(--c-text-0c1b4c)]">
                원하는 곳에 활용해 보세요.
              </span>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[12px]">지원 형식</span>
              {FORMATS.map((f) => (
                <span
                  key={f}
                  className="rounded-full bg-[var(--control-subtle)] px-2.5 py-0.5 text-[12px] font-medium text-[color:var(--c-text-4a5272)]"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <nav
            aria-label="사이트 메뉴"
            className="flex gap-14 text-[14px] font-medium sm:gap-20"
          >
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <div className="mb-3 text-[13px] font-semibold text-[color:var(--c-text-0c1b4c)]">
                  {col.title}
                </div>
                <ul className="flex flex-col gap-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={link}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-10 border-t border-[color:var(--c-border-e3e6f0)] pt-6 text-[12px]">
          <div className="font-semibold text-[color:var(--c-text-0c1b4c)]">
            {COMPANY.name}
          </div>
          {rows.length > 0 && (
            <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-0.5">
              {rows.map(([label, value]) => (
                <div key={label} className="flex gap-1.5">
                  <dt>{label}</dt>
                  <dd className="text-[color:var(--c-text-4a5272)]">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-[11px] text-[color:var(--c-text-99a1b1)]">
            © 2026 MAC (Make a Chart). All rights reserved. · 이 서비스의 글꼴은
            Pretendard입니다.
          </p>
        </div>
      </div>
      {/* big translucent wordmark along the bottom edge (handoff footer) */}
      <div aria-hidden className="pointer-events-none h-[19vw] overflow-hidden">
        <svg
          viewBox="152 36 250 72"
          className="mx-auto block w-[calc(100%-4rem)] max-w-none fill-[color:var(--violet-500)] opacity-[0.08]"
        >
          <path d={WORDMARK} />
          <rect x="384.213" y="88.5818" width="16.1455" height="16.1455" />
        </svg>
      </div>
    </footer>
  );
}
