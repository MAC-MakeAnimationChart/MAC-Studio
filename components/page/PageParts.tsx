import Link from "next/link";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Primitives";
import { Reveal } from "@/components/ui/Reveal";
import { ScaleBox } from "./ScaleBox";
import { IsoBlockRise } from "@/components/ui/IsoBlock";
import { GlassPie } from "@/components/ui/GlassPie";

/**
 * 하위 페이지 공통 문법(v9) — 홈과 같은 토큰·글자 스타일로, 화면은 최대한 단순하게.
 *  - PageShell: 헤더 + 본문 + 밝은 연보라 푸터(메모 143)
 *  - PageHero: 왼쪽 라벨·제목·설명·버튼 / 오른쪽 그림(있을 때만)
 *  - SplitRow: 설명 행 = 왼쪽 글 · 오른쪽 그림(항상 같은 방향 — 사용자 지시)
 *  - MediaPanel: 오른쪽 그림 판(5:4, 모서리 36). 고정 크기 목업은 판에 맞춰 통째로 줄여요
 *  - CtaBand: 페이지 끝 보라 띠(왼쪽 글 + 버튼) — 지금은 스튜디오만
 *  - LinkCards: 페이지 끝 바로가기 카드 2장(토스 뉴스룸 끝 '토스피드 · 브랜드 리소스' 카드 문법, 메모 131)
 */

export function PageShell({ children, footer = true }: { children: ReactNode; footer?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main data-header="light" className="bg-bg-primary">
        {children}
      </main>
      {/* 메모 143: 하위 페이지 푸터는 위 흰 섹션에서 연보라로 이어지는 밝은 바탕 */}
      {footer && (
        <div className="footer-light text-text-primary">
          <SiteFooter tone="light" />
        </div>
      )}
    </>
  );
}

/** 둘로 나눈 칸: 글 5 : 그림 7(1024 이상), 그 아래는 글 → 그림 순서로 쌓여요 */
const SPLIT = "grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16";

export function PageHero({
  eyebrow,
  title,
  lead,
  actions,
  media,
  children,
  tight = false,
}: {
  eyebrow: string;
  title: readonly string[];
  /** 설명 문장(메모 125·129·133: 차트 목록·데이터 형식·요금제는 뺐어요) */
  lead?: string;
  actions?: ReactNode;
  media?: ReactNode;
  /** 제목 묶음 아래에 붙는 내용(요약 칸 등) */
  children?: ReactNode;
  /** 바로 아래에 띠(회색 판 등)가 붙을 때 아래 여백을 64px로 */
  tight?: boolean;
}) {
  return (
    <section data-section="PageHero" className={`page-top ${tight ? "pb-16" : "pb-(--split-gap)"}`}>
      <div className={`container-layout ${media ? SPLIT : ""}`}>
        <div className="max-w-measure-lg">
          <Eyebrow>{eyebrow}</Eyebrow>
          {/* 메모 127·130·134: 하위 페이지 제목은 모두 아래 구역 제목(BlockTitle)과 같은 display-md */}
          <Reveal as="h1" delay={80} className="mt-5 text-display-md text-text-primary">
            {title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </Reveal>
          {lead && (
            <Reveal as="p" delay={160} className="mt-6 text-body-lg text-text-secondary">
              {lead}
            </Reveal>
          )}
          {actions && (
            <Reveal delay={240} className="mt-10 flex flex-wrap gap-2">
              {actions}
            </Reveal>
          )}
        </div>
        {media}
      </div>
      {children && <div className="container-layout mt-16">{children}</div>}
    </section>
  );
}

/** 페이지 안 작은 구역 제목(라벨 + display-md) — 홈 섹션 제목보다 한 단계 작게 */
export function BlockTitle({ eyebrow, lines, lead, className = "" }: { eyebrow?: string; lines: readonly string[]; lead?: string; className?: string }) {
  return (
    <div className={`max-w-measure-lg ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Reveal as="h2" delay={80} className={`text-display-md text-text-primary ${eyebrow ? "mt-5" : ""}`}>
        {lines.map((l) => (
          <span key={l} className="block">
            {l}
          </span>
        ))}
      </Reveal>
      {lead && (
        <Reveal as="p" delay={160} className="mt-6 text-body-lg text-text-secondary">
          {lead}
        </Reveal>
      )}
    </div>
  );
}

export function SplitRow({
  step,
  title,
  desc,
  link,
  media,
  children,
  id,
}: {
  step: string;
  title: string;
  desc: string;
  link?: { label: string; href: string };
  media: ReactNode;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <div id={id} data-section="SplitRow" className={SPLIT}>
      <div className="max-w-measure-sm">
        <Reveal as="p" className="text-eyebrow text-text-brand">
          {step}
        </Reveal>
        <Reveal as="h3" delay={80} className="mt-5 whitespace-pre-line text-title-xl text-text-primary">
          {title}
        </Reveal>
        <Reveal as="p" delay={160} className="mt-6 whitespace-pre-line text-body-lg text-text-secondary">
          {desc}
        </Reveal>
        {children && (
          <Reveal delay={200} className="mt-8">
            {children}
          </Reveal>
        )}
        {link && (
          <Reveal delay={240} className="mt-8">
            <Button href={link.href} variant="subtle">
              {link.label}
            </Button>
          </Reveal>
        )}
      </div>
      {media}
    </div>
  );
}

/** 설명 행 여러 개 — 행 사이 --split-gap */
export function SplitList({ children }: { children: ReactNode }) {
  return <div className="container-layout flex flex-col gap-(--split-gap) pb-(--split-gap)">{children}</div>;
}

type Tone = "soft" | "sky" | "plain" | "canvas";
const TONES: Record<Tone, string> = {
  // 메모 202: 토스식 회색 판(편집 툴 작업 판과 같은 색)
  canvas: "bg-(--color-canvas)",
  // 토스 광고 카드 그림 칸과 같은 은은한 그라데이션(ChartCard와 같은 값)
  soft: "bg-gradient-to-b from-violet-50 to-bg-tertiary",
  sky: "hero-sky",
  plain: "bg-bg-secondary",
};

/**
 * MediaPanel — 오른쪽 그림 판.
 * base가 있으면(고정 크기 목업) 판 크기에 맞춰 통째로 줄이고(ScaleBox, 잘림 없음), 없으면 가운데에 그대로 놓아요(작은 화면에선 판 높이가 내용만큼).
 */
export function MediaPanel({
  tone = "soft",
  base,
  fit,
  bleed = false,
  children,
  className = "",
}: {
  tone?: Tone;
  base?: { w: number; h: number };
  fit?: number;
  /** 메모 203: 목업을 가운데가 아니라 크게 키워 오른쪽·아래 가장자리 밖으로 넘치게(판이 잘라요) */
  bleed?: boolean;
  children: ReactNode;
  className?: string;
}) {
  // 메모 213: 그림 판도 화면에 들어오면 나타나고, 안의 차트는 그때 자라요(.reveal[data-shown] .tc-*)
  return (
    <Reveal className="w-full">
    <div aria-hidden className={`relative w-full overflow-hidden rounded-3xl ${TONES[tone]} ${base ? "aspect-(--media-ratio)" : "lg:aspect-(--media-ratio)"} ${className}`}>
      {base && bleed ? (
        <div className="media-bleed" style={{ aspectRatio: `${base.w} / ${base.h}` }}>
          <ScaleBox w={base.w} h={base.h} fit={1}>
            {children}
          </ScaleBox>
        </div>
      ) : base ? (
        <ScaleBox w={base.w} h={base.h} fit={fit}>
          {children}
        </ScaleBox>
      ) : (
        <div className="flex items-center justify-center p-6 md:p-10 lg:absolute lg:inset-0">{children}</div>
      )}
    </div>
    </Reveal>
  );
}

/** 앱 화면 창(1000×650 목업을 담는 흰 창) — 그림자 없이 테두리만 */
export function AppWindow({ children }: { children: ReactNode }) {
  return <div className="size-full overflow-hidden rounded-lg border border-border-default bg-bg-primary">{children}</div>;
}

/** 목업을 얹는 흰 카드(설명 행 그림 판 안) */
export function MockCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`w-full max-w-measure-sm rounded-xl border border-border-default bg-bg-primary p-5 ${className}`}>{children}</div>;
}

export function CtaBand({
  title,
  lead,
  primary,
  secondary,
}: {
  title: readonly string[];
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section data-section="CtaBand" className="pb-(--split-gap)">
      <div className="container-layout">
        <div className="cta-band overflow-hidden rounded-3xl px-6 py-12 text-text-on-inverse md:px-16 md:py-16">
          <div className="max-w-measure-lg">
            <Reveal as="h2" className="text-display-md">
              {title.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </Reveal>
            <Reveal as="p" delay={80} className="mt-6 text-body-lg">
              {lead}
            </Reveal>
            <Reveal delay={160} className="mt-10 flex flex-wrap gap-2">
              <Button href={primary.href} variant="inverse" size="lg">
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="ghost-inverse" size="lg">
                  {secondary.label}
                </Button>
              )}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * LinkCards — 페이지 끝 바로가기 카드 2장(메모 206: 토스 비즈니스 '시작과 운영' 카드 문법, 길이는 짧게).
 * 위 왼쪽에 굵은 제목 + 작은 바로가기 글, 오른쪽 아래에 3D 차트(유리 막대는 화면에 들어오면 솟아오르고, 유리 원형은 조각이 돌아가며 들려요).
 * tone: brand(보라 그라데이션 · 흰 글자, 주 행동) · light(토스 회색 판 · 진한 글자). 카드 전체가 링크, 마우스를 올리면 3D가 살짝 떠올라요.
 * 바로가기 글 옆 화살표는 넣지 않았어요(사용자: 화살표 금지). 작은 화면에서는 위아래로 쌓여요.
 */
const LINK_PIE = {
  slices: [
    { v: 40, c: "violet-500" },
    { v: 26, c: "violet-300" },
    { v: 20, c: "violet-700" },
    { v: 14, c: "violet-200" },
  ],
  r: 100,
  k: 0.5,
  depth: 30,
};
export function LinkCards({ items }: { items: readonly { label: string; title: string; href: string; tone: "brand" | "light"; art: "bars" | "pie" }[] }) {
  return (
    <section data-section="LinkCards" className="container-layout pb-(--split-gap)">
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        {items.map((it, i) => {
          const brand = it.tone === "brand";
          return (
            <Reveal key={it.href} delay={i * 80}>
              <Link
                href={it.href}
                className={`group relative flex h-(--link-card-h) flex-col overflow-hidden rounded-3xl px-8 pt-9 transition-transform duration-200 ease-[var(--ease-out-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-[0.99] md:px-10 md:pt-10 ${
                  brand ? "link-card-brand text-text-on-inverse" : "bg-(--color-canvas) text-text-primary"
                }`}
              >
                <span className="link-card-title relative z-10 text-title-lg font-bold">{it.title}</span>
                <span className={`relative z-10 mt-3 text-body-md font-semibold ${brand ? "text-text-on-inverse" : "text-text-brand"}`}>{it.label}</span>
                <span aria-hidden data-paper className="link-card-art pointer-events-none transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-2">
                  {it.art === "bars" ? <IsoBlockRise shape="bar3" unit={52} glass className="w-full" /> : <GlassPie {...LINK_PIE} lift={0.14} className="w-full" />}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
