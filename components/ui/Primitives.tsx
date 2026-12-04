import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/** Eyebrow — 섹션 라벨: mono 한 줄 (토스 웹 'Toss Ads' 라벨 문법). 화면에 들어오면 등장해요. */
export function Eyebrow({ children, tone = "default", className = "" }: { children: ReactNode; tone?: "default" | "inverse"; className?: string }) {
  return (
    <Reveal as="p" className={`text-eyebrow ${tone === "inverse" ? "text-text-on-inverse-muted" : "text-text-eyebrow"} ${className}`}>
      {children}
    </Reveal>
  );
}

/** Chip — 상태·형식 표시 */
type ChipTone = "neutral" | "brand" | "success" | "muted" | "plain" | "warning" | "inverse";
const chipTones: Record<ChipTone, string> = {
  neutral: "bg-bg-tertiary text-text-primary",
  brand: "bg-bg-brand-subtle text-(--color-text-on-brand-subtle)",
  success: "bg-bg-success-subtle text-status-success",
  warning: "bg-bg-warning-subtle text-text-warning",
  muted: "bg-bg-secondary text-text-secondary border border-border-default",
  plain: "bg-bg-primary text-text-secondary", // 메모 235: 회색 판 위 '준비 중' — 테두리 없이
  inverse: "bg-white/12 text-text-on-inverse",
};
/** size: sm = 높이 24 · 12px(기본) / md = 높이 28 · 14px(메모 237) */
export function Chip({ children, tone = "neutral", size = "sm", className = "" }: { children: ReactNode; tone?: ChipTone; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill whitespace-nowrap ${size === "md" ? "h-7 px-2.5 text-body-sm" : "h-6 px-2 text-caption"} ${chipTones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** SectionTitle — 섹션 제목 (토스 웹 섹션 제목: 64/52/48 · 700 · 행간 1.28). 라벨 다음에 등장해요. */
export function SectionTitle({
  lines,
  className = "",
  tone = "default",
  size = "lg",
}: {
  lines: readonly string[];
  className?: string;
  tone?: "default" | "inverse";
  size?: "lg" | "md";
}) {
  return (
    <Reveal as="h2" delay={80} className={`${size === "lg" ? "text-display-lg" : "text-display-md"} ${tone === "inverse" ? "text-text-on-inverse" : "text-text-primary"} ${className}`}>
      {lines.map((l, i) => (
        <span key={i} className="block">
          {l}
        </span>
      ))}
    </Reveal>
  );
}

/** SectionLead — 섹션 제목 아래 설명 (제목과 24px 간격, 제목 다음에 등장) */
export function SectionLead({ children, className = "", tone = "default" }: { children: ReactNode; className?: string; tone?: "default" | "inverse" }) {
  return (
    <Reveal as="p" delay={160} className={`mt-6 text-body-lg ${tone === "inverse" ? "text-text-on-inverse-muted" : "text-text-secondary"} ${className}`}>
      {children}
    </Reveal>
  );
}
