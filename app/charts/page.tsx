import type { Metadata } from "next";
import Link from "next/link";
import { BlockTitle, PageHero, pillPrimary } from "@/components/page-parts";
import { HomeCharts } from "@/components/home-charts";
import { renderPreviews } from "@/components/preview-nodes";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/charts");

export default function ChartsPage() {
  // example pictures: drawn once at build time (see components/preview-nodes.tsx)
  const previews = renderPreviews();
  return (
    <main className="text-[color:var(--c-text-0c1b4c)]">
      <PageHero
        eyebrow="Charts"
        title={["데이터에 맞는 차트를 찾고,", "MAC과 함께 만들어 보세요"]}
        actions={
          <Link href="/studio" className={pillPrimary}>
            무료로 시작하기
          </Link>
        }
      />
      <section className="mx-auto max-w-[1200px] px-5 pb-24 sm:px-8 sm:pb-32">
        <div className="mb-10">
          <BlockTitle lines={["차트 둘러보기"]} />
        </div>
        <HomeCharts previews={previews} />
      </section>
    </main>
  );
}
