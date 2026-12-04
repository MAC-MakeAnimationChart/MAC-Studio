import type { ReactNode } from "react";
import Link from "next/link";
import { Breadcrumb } from "@/components/breadcrumb";
import { CanvasCard, Eyebrow, pillSubtle } from "@/components/page-parts";

// Shared shell for the terms / privacy pages: label + title, then the text on a white card over a grey slab.
export function LegalPage({
  title,
  path,
  eyebrow,
  children,
}: {
  title: string;
  path: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-[1200px] px-5 pt-14 pb-24 text-[color:var(--c-text-0c1b4c)] sm:px-8 sm:pt-24">
      <Breadcrumb trail={[{ name: title, path }]} visible={false} />
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1 className="mt-5 mb-12 text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
        {title}
      </h1>
      <div className="max-w-[760px]">
        <CanvasCard>
          <div className="flex flex-col gap-4 text-[16px] leading-[1.8]">
            {children}
          </div>
          <div className="mt-8">
            <Link href="/" className={pillSubtle}>
              홈으로 돌아가기
            </Link>
          </div>
        </CanvasCard>
      </div>
    </main>
  );
}
