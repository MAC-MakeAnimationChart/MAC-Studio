"use client";

import { Button } from "@/components/ui/Button";
import { useSession } from "@/lib/session";

/**
 * PlanCta — 이용 안내 비교 표의 버튼. 로그인한 상태면 'Studio 회원' 칸은 '이용 중'(누를 수 없음)으로 바뀌어요(lib/session 예시 로그인).
 */
export function PlanCta({ cta, current, pick }: { cta: { label: string; href: string }; current?: string; pick: boolean }) {
  const { session } = useSession();
  if (!cta.href || (session && current)) {
    return (
      <Button size="lg" className="w-full" disabled>
        {session && current ? current : cta.label}
      </Button>
    );
  }
  return (
    <Button href={cta.href} variant={pick ? "gradient" : "subtle"} size="lg" className="w-full">
      {cta.label}
    </Button>
  );
}
