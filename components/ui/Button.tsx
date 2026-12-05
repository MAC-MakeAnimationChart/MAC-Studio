import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Button — 역할: 행동 유도
 * variant
 *  - primary: 보라 그라데이션(밝은 빛 → plum-500 → plum-600, 메모 214) — 밝은 배경의 주 행동
 *  - secondary: 흰 바탕 + 회색 테두리 (보조 행동)
 *  - inverse: 흰 채움 (어두운 배경의 주 행동, 레퍼런스의 'Book a Demo')
 *  - ghost-inverse: 투명 + 흰 테두리 (어두운 배경의 보조 행동)
 *  - subtle / subtle-inverse: 헤더 '시작하기'와 같은 연한 바탕 (밝은 / 어두운 배경의 보조 행동)
 *  - gradient: 그라데이션 보라 채움(요금제 추천 카드 주 행동, 메모 140). 마우스를 올리면 빛이 오른쪽으로 옮겨가요
 *  - danger: 빨강 채움(bg-danger = red-700, 흰 글자 5.3:1) — 되돌릴 수 없는 행동(탈퇴 · 삭제 확인). 마이페이지 삭제 확인 창과 같은 색
 *    (MAC-Studio에서 추가 12/05, 원본 mac-web에는 아직 없어요)
 * arrow: 오른쪽에 화살표 상자(레퍼런스 노란 화살표 자리 → 바이올렛)
 */
type Variant = "primary" | "secondary" | "inverse" | "ghost-inverse" | "subtle" | "subtle-inverse" | "gradient" | "danger";
type Size = "md" | "lg";

const base =
  "group relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-[background-color,background-position,border-color,color,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98] disabled:pointer-events-none disabled:bg-none disabled:bg-(--color-bg-disabled) disabled:text-(--color-text-on-disabled)"; // 메모 272: 꺼짐 = 회색 면 + 흰 글자(밤엔 어두운 회색 + 흐린 글자), 시작하기 알약과 같은 규칙

const variants: Record<Variant, string> = {
  primary: "bg-gradient-brand text-text-on-brand hover:bg-right", // 메모 214: 모든 primary 버튼 = 덜 쨍한 보라 그라데이션
  secondary: "border border-border-default bg-bg-primary text-text-primary hover:border-border-strong",
  inverse: "bg-bg-primary text-text-primary hover:bg-bg-tertiary",
  "ghost-inverse": "border border-border-on-inverse text-text-on-inverse hover:bg-white/10",
  subtle: "bg-bg-control-subtle text-text-primary hover:bg-grey-200",
  "subtle-inverse": "bg-bg-control-subtle-inverse text-text-on-inverse backdrop-blur-header hover:bg-white/15",
  gradient: "bg-gradient-brand text-text-on-brand hover:bg-right",
  danger: "bg-bg-danger text-text-on-brand hover:brightness-95",
};

const sizes: Record<Size, string> = {
  md: "h-[var(--control-md)] px-4 text-body-sm",
  lg: "h-[var(--control-lg)] px-5 text-body-md",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  arrow = false,
  className = "",
  onClick,
  type = "button",
  ariaLabel,
  tabIndex,
  disabled,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  ariaLabel?: string;
  tabIndex?: number;
  disabled?: boolean;
}) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${arrow ? "pr-2" : ""} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && (
        <span
          className={`ml-2 inline-flex size-8 items-center justify-center rounded-xs transition-transform duration-200 ease-[var(--ease-out-soft)] group-hover:translate-x-0.5 ${
            variant === "primary" ? "bg-white/18 text-text-on-brand" : "bg-violet-100 text-(--color-text-on-brand-subtle)"
          }`}
        >
          <Icon name="arrowRight" size={16} />
        </span>
      )}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel} tabIndex={tabIndex}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={cls} onClick={onClick} aria-label={ariaLabel} tabIndex={tabIndex} disabled={disabled}>
      {inner}
    </button>
  );
}
