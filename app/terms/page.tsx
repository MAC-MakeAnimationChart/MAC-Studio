import type { Metadata } from "next";
import { LegalBlocks, LegalPage } from "@/components/page/LegalPage";
import { termsBlocks } from "@/content/legal";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/terms");

// 본문은 법무 확정본을 옮긴 content/legal.ts 입니다. Keep the version in sync with NEXT_PUBLIC_TERMS_VERSION.
export default function TermsPage() {
  return (
    <LegalPage doc="terms" notice="시행일 2026년 12월 7일">
      <LegalBlocks blocks={termsBlocks} />
    </LegalPage>
  );
}
