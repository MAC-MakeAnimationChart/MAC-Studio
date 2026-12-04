import { SiteHeader } from "@/components/sections/SiteHeader";
import { Hero } from "@/components/sections/Hero";
import { StoryScroll } from "@/components/sections/StoryScroll";
import { ChartShowcase } from "@/components/sections/ChartShowcase";
import { AllFeatures } from "@/components/sections/AllFeatures";
import { Onboarding } from "@/components/sections/Onboarding";
import { Privacy } from "@/components/sections/Privacy";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { FluteGlow, SkyBackground } from "@/components/fx/SkyBackground";
import { JsonLd } from "@/components/json-ld";
import {
  INSTAGRAM_URL,
  ORG_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  pageMetadata,
} from "@/lib/seo";

export const metadata = pageMetadata("/");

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
      url: `${SITE_URL}/start`,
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

export default function Home() {
  return (
    <>
      <JsonLd data={structuredData} />
      <SiteHeader />
      <main>
        <Hero />
        <StoryScroll />
        <ChartShowcase />
        <AllFeatures />
        <Onboarding />
      </main>
      {/* 개인정보부터 푸터 맨 아래까지 한 장의 하늘(개인정보는 그 위를 흰 종이가 덮고 있다가 구멍이 커지며 하늘이 드러나요) */}
      <div className="relative isolate overflow-clip text-text-on-inverse">
        <SkyBackground />
        <Privacy />
        {/* FAQ~푸터: 개인정보 뒤로 끌어올려 구멍이 열리면 바로 보여요 */}
        <div className="relative md:-mt-(--privacy-pull)">
          <Faq />
          <div className="relative">
            <FluteGlow />
            <FinalCta />
            <SiteFooter />
          </div>
        </div>
      </div>
    </>
  );
}
