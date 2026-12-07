import Script from "next/script";

// Google Analytics 4. Off until NEXT_PUBLIC_GA_ID (like G-XXXXXXXXXX) is set, so nothing third-party
// loads by default. Loaded after the page is interactive so it never delays the first paint.
// Before turning it on, add Google Analytics to the 개인정보처리방침 (app/privacy/page.tsx); see docs/SEO.md.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
// Microsoft Clarity (heatmaps, session recordings). Off until NEXT_PUBLIC_CLARITY_ID is set; same privacy
// policy rule as GA. Screens that show the user's data carry data-clarity-mask="True" (see docs/ANALYTICS.md).
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID;

export function Analytics() {
  return (
    <>
      {GA_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {CLARITY_ID && (
        <Script id="clarity-init" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
        </Script>
      )}
    </>
  );
}
