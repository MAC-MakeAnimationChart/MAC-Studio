import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { HomeCharts } from "@/components/home-charts";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { NightBand } from "@/components/home/night-band";
import { Steps } from "@/components/home/steps";
import { Story } from "@/components/home/story";
import { renderPreviews } from "@/components/preview-nodes";
import { Reveal } from "@/components/reveal";
import { STUDIO_CATALOG } from "@/lib/chart-catalog";
import {
  ORG_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  INSTAGRAM_URL,
  pageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/");

// Structured data for the home page: who runs the site, the site itself, and the tool.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: ORG_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/logo-mark.png`,
      sameAs: [INSTAGRAM_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "ko-KR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: `${SITE_URL}/studio`,
      description: SITE_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "ko-KR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

const available = STUDIO_CATALOG.filter((c) => c.available).length;

export default function Home() {
  // example pictures for the chart list: drawn once at build time (see components/preview-nodes.tsx)
  const previews = renderPreviews();
  return (
    <main className="home-page text-[color:var(--c-text-0c1b4c)]">
      <JsonLd data={structuredData} />
      <Hero />
      <Story />

      <section
        id="charts"
        className="mx-auto flex max-w-[1200px] scroll-mt-16 flex-col gap-10 px-5 py-24 sm:px-8 sm:py-32"
      >
        <Reveal className="flex flex-col gap-4">
          <span className="text-[14px] font-semibold text-[color:var(--violet-500)]">
            Charts
          </span>
          <h2 className="text-[32px] leading-[1.3] font-bold tracking-[-0.02em] sm:text-[40px]">
            데이터에 어울리는
            <br />
            차트를 찾아보세요
          </h2>
          <p className="text-[16px] leading-7 text-[color:var(--c-text-4a5272)]">
            MAC Studio(무료)는{" "}
            <b className="text-[color:var(--violet-500)]">{available}가지</b>{" "}
            차트를 바로 만들 수 있어요.
          </p>
        </Reveal>
        <HomeCharts previews={previews} />
      </section>

      <Features />
      <Steps />
      <NightBand chartCount={available} />
    </main>
  );
}
