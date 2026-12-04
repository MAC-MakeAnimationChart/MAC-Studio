import type { ReactNode } from "react";
import { PageHero, PageShell } from "./PageParts";
import { Button } from "@/components/ui/Button";
import { legalPages } from "@/content/pages";

/**
 * 이용약관 · 개인정보처리방침 공통: 페이지 머리 + 회색 판 위 흰 글 카드.
 * 12/05 MAC-Studio 이식: 팀이 쓴 실제 본문(children)이 있으면 '준비 중' 안내 대신 그 본문을 같은 카드에 넣어요.
 */
export function LegalPage({ doc, notice, children }: { doc: "terms" | "privacy"; notice?: string; children?: ReactNode }) {
  const d = legalPages[doc];
  return (
    <PageShell>
      <PageHero eyebrow={d.eyebrow} title={d.title} tight />
      <section className="container-layout pb-(--split-gap)">
        <div className="max-w-(--container-card-lg) rounded-3xl bg-(--color-canvas) p-2">
          <div className="rounded-2xl bg-bg-primary px-6 py-8 md:px-10 md:py-10">
            <p className="text-body-sm text-text-tertiary">{notice ?? legalPages.updated}</p>
            {children ? (
              <div className="mt-4 flex flex-col gap-3 text-body-lg text-text-primary">{children}</div>
            ) : (
              <>
                <h2 className="mt-4 text-title-sm font-bold text-text-primary">{d.heading}</h2>
                <div className="mt-3 flex flex-col gap-3">
                  {d.body.map((p) => (
                    <p key={p} className="whitespace-pre-line text-body-lg text-text-primary">
                      {p}
                    </p>
                  ))}
                </div>
              </>
            )}
            <div className="mt-8">
              <Button href={legalPages.back.href} variant="subtle">
                {legalPages.back.label}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
