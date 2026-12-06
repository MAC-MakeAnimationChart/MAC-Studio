import type { Metadata } from "next";
import { LegalBlocks, LegalPage } from "@/components/page/LegalPage";
import { privacyBlocks } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/privacy");

// 본문은 법무 확정본을 옮긴 content/legal.ts 입니다.
export default function PrivacyPage() {
  return (
    <LegalPage doc="privacy" notice="시행일 2026년 12월 7일">
      <LegalBlocks blocks={privacyBlocks} />
    </LegalPage>
  );
}
