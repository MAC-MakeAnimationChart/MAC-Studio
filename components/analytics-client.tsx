"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { notePath, track } from "@/lib/track";

// Social login comes back to /auth/callback/<provider>?code=…&state=…. That one-time code must not reach
// GA4 (page_location) or Clarity (page URL), so neither tool starts on /auth/*. In a popup the window
// closes there; when the page itself went to the provider, the tools start once it moves on (/mypage …).
const HOLD = /^\/auth\//;
// A page that throws in a loop would otherwise send hundreds of app_error events
const MAX_ERRORS = 5;

const errorType = (e: unknown) => {
  const name = e instanceof Error ? e.name : typeof e;
  return /^[A-Za-z]{1,30}$/.test(name) ? name : "other";
};

export function AnalyticsClient({ gaId, clarityId }: { gaId?: string; clarityId?: string }) {
  const path = usePathname();

  useEffect(() => notePath(path), [path]);

  // Screen errors: only the error's kind (TypeError …). Messages can quote the user's data, so they stay here.
  useEffect(() => {
    let sent = 0;
    const send = (kind: string, e: unknown) => {
      if (sent >= MAX_ERRORS) return;
      sent += 1;
      track("app_error", { error_type: `${kind}:${errorType(e)}` });
    };
    const onError = (e: ErrorEvent) => send("error", e.error);
    const onRejection = (e: PromiseRejectionEvent) => send("rejection", e.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  if (HOLD.test(path)) return null;
  return (
    <>
      {gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');`}
          </Script>
        </>
      )}
      {clarityId && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}
    </>
  );
}
