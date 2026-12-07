import { Suspense } from "react";
import { AnalyticsClient } from "@/components/analytics-client";

// Google Analytics 4. Off until NEXT_PUBLIC_GA_ID (like G-XXXXXXXXXX) is set, so nothing third-party
// loads by default. Loaded after the page is interactive so it never delays the first paint.
// Before turning it on, add Google Analytics to the 개인정보처리방침 (app/privacy/page.tsx); see docs/SEO.md.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
// Microsoft Clarity (heatmaps, session recordings). Off until NEXT_PUBLIC_CLARITY_ID is set; same privacy
// policy rule as GA. Screens that show the user's data carry data-clarity-mask="True" (see docs/ANALYTICS.md).
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

export function Analytics() {
  // In development the page-path notes and error listeners still run, so events print with their values
  if (!GA_ID && !CLARITY_ID && process.env.NODE_ENV === "production") return null;
  // usePathname waits for the URL on dynamic routes (/auth/callback/[provider]); nothing to show meanwhile
  return (
    <Suspense fallback={null}>
      <AnalyticsClient gaId={GA_ID} clarityId={CLARITY_ID} />
    </Suspense>
  );
}
