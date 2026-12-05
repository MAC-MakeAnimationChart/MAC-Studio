import { TossChart } from "@/components/mock/TossChart";
import type { TossKind } from "@/lib/tossCharts";
import { Chip } from "@/components/ui/Primitives";
import { gallery } from "@/content/home";

/**
 * 차트 카드 — toss.im 광고 구간 카드 실측: 332×467 · 흰 카드 모서리 36 · 안쪽 그림 칸(12px 들여) · 아래 회색 14px 문구 + 굵은 18px 이름.
 * cap(0~1): 0 = 차트만 꽉 차게(쌓기 구간, 메모 73·85) → 1 = 토스 광고 카드와 같은 모양(그림 칸 은은한 그라데이션 위에
 * 흰 차트 파트가 떠 있고, 아래 설명·이름, 메모 90).
 */
export type ChartCardData = (typeof gallery.cards)[number];

export function ChartCard({ c, className = "", cap = 1 }: { c: ChartCardData; className?: string; cap?: number }) {
  const live = c.status === "live";
  return (
    <div className={`flex h-(--ad-card-h) w-(--ad-card-w) shrink-0 flex-col rounded-3xl bg-bg-primary p-3 pb-0 ${className}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-(--radius-ad-inner)">
        {/* 토스 그림 칸: 은은한 그라데이션 */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-violet-50 to-bg-tertiary" style={{ opacity: cap }} />
        {!live && (
          <span className="absolute left-4 top-4 z-10" style={{ opacity: cap }}>
            <Chip tone="muted">준비 중</Chip>
          </span>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="w-full rounded-2xl bg-(--color-bg-elevated) px-5 py-7"
            style={{ transform: `scale(${1 - 0.14 * cap})`, opacity: live ? 1 : 1 - 0.4 * cap, outline: cap > 0.02 ? `1px solid color-mix(in oklab, var(--color-border-default) ${Math.round(cap * 100)}%, transparent)` : undefined }}
          >
            <TossChart kind={c.kind as TossKind} className="w-full" paper="var(--color-bg-elevated)" />
          </div>
        </div>
      </div>
      <div className="flex h-(--card-caption-h) flex-col justify-center gap-0.5 px-6" style={{ opacity: cap, transform: `translateY(${(1 - cap) * 12}px)` }}>
        <p className="text-body-sm font-medium text-text-secondary">{c.when}</p>
        <p className="text-title-sm font-bold text-text-primary">{c.name}</p>
      </div>
    </div>
  );
}
