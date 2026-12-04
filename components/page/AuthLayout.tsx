import type { ReactNode } from "react";
import { PageShell } from "./PageParts";
import { ChartMarquee } from "./ChartMarquee";

/**
 * AuthLayout — 로그인·회원가입 화면: 왼쪽 폼 · 오른쪽 그림 판.
 * 메모 145(핀 'Web sign up' 영상): 오른쪽 판 = 브랜드 보라 그라데이션(.auth-sky) 위로 흰 차트 카드가 세로로 흘러가요(ChartMarquee).
 * 판 위 제목·설명은 레퍼런스처럼 두지 않아요. 판은 헤더 아래에서 화면 끝까지, 바깥 16px 여백. 1024 미만에서는 폼만 보여요.
 */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <PageShell footer={false}>
      <section className="grid min-h-svh lg:grid-cols-2">
        <div className="flex justify-center px-5 pb-16 page-top md:px-12 lg:items-center lg:pt-(--header-h)">
          {children}
        </div>
        <div aria-hidden className="hidden pb-(--auth-panel-inset) pr-(--auth-panel-inset) pt-(--header-h) lg:block">
          <div className="auth-sky relative h-full overflow-hidden rounded-3xl">
            <ChartMarquee />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
