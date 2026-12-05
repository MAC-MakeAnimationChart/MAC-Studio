import { TossChart } from "./TossChart";

/**
 * ChartTrio — 차트 목록 첫 그림: 지금 만들 수 있는 3가지(막대 크게 + 선·원형)를 흰 카드로.
 * 고정 크기(CHART_TRIO)로 그리고 그림 판(MediaPanel base)이 통째로 줄여요.
 */
export const CHART_TRIO = { w: 720, h: 540 };

function Card({ kind, className = "" }: { kind: "bar" | "line" | "pie"; className?: string }) {
  return (
    <div className={`flex items-center justify-center rounded-2xl border border-border-default bg-bg-primary px-6 py-5 ${className}`}>
      <TossChart kind={kind} className="w-full" />
    </div>
  );
}

export function ChartTrio() {
  return (
    <div className="grid size-full grid-cols-[1.45fr_1fr] gap-4">
      <Card kind="bar" />
      <div className="grid grid-rows-2 gap-4">
        <Card kind="line" />
        <Card kind="pie" className="px-10" />
      </div>
    </div>
  );
}
