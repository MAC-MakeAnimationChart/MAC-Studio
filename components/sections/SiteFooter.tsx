import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Chip } from "@/components/ui/Primitives";
import { footer } from "@/content/home";
import { COMPANY } from "@/lib/company";

/**
 * SiteFooter — 레퍼런스 푸터(아래 거대한 워드마크)
 * tone: inverse(홈 — 보라 하늘 위 흰 글자) · light(하위 페이지 — 위 흰 섹션에서 연보라로 이어지는 바탕, 메모 143).
 * light의 작은 회색 글자는 violet-50 위에서도 4.5:1이 넘는 text-eyebrow(grey-700)로 써요.
 */
const TONE = {
  inverse: { muted: "text-text-on-inverse-muted", strong: "text-text-on-inverse", link: "text-text-on-inverse hover:text-violet-100", chip: "inverse", logo: "dark", mark: "var(--color-text-on-inverse)", markOpacity: 0.12, header: "dark" },
  light: { muted: "text-text-eyebrow", strong: "text-text-primary", link: "text-text-primary hover:text-text-brand", chip: "neutral", logo: "color", mark: "var(--color-violet-500)", markOpacity: 0.08, header: "light" },
} as const;

export function SiteFooter({ tone = "inverse" }: { tone?: "inverse" | "light" }) {
  const t = TONE[tone];
  return (
    <footer data-section="SiteFooter" data-header={t.header} className="relative overflow-hidden">
      <div className="container-layout grid gap-12 pb-12 pt-16 md:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo color={t.logo} className="h-6 w-auto" />
          <p className="mt-6 text-title-lg">
            <span className={`block ${t.muted}`}>{footer.tagline.muted}</span>
            <span className={`block ${t.strong}`}>{footer.tagline.strong}</span>
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6">
            {footer.columns.map((c) => (
              <div key={c.title}>
                <p className={`text-caption ${t.muted}`}>{c.title}</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} className={`text-body-sm ${t.link} ${l.href === "/privacy" ? "font-bold" : ""}`}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="md:justify-self-end">
          <p className={`text-caption ${t.muted}`}>{footer.formatsTitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {footer.formats.map((f) => (
              <Chip key={f} tone={t.chip}>
                {f}
              </Chip>
            ))}
          </div>
          <p className={`mt-10 text-caption ${t.muted}`}>{footer.copyright}</p>
          {/* 법무 확정본: 사업자 정보 · 호스팅 */}
          <address className={`mt-3 max-w-96 text-caption not-italic ${t.muted}`}>
            {COMPANY.name} | 대표이사 {COMPANY.ceo} | 사업자등록번호 {COMPANY.businessNumber}
            <br />
            주소 {COMPANY.address}
            <br />
            이메일 {COMPANY.email} | 호스팅 Amazon Web Services
          </address>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none h-[19vw] overflow-hidden">
        <svg viewBox="152 36 250 72" className="mx-auto block w-[calc(100%-var(--layout-gutter)*2)] max-w-none">
          <use href="#mac-wordmark" />
        </svg>
      </div>
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <g id="mac-wordmark" style={{ fill: t.mark, fillOpacity: t.markOpacity }}>
            <WordmarkPaths />
          </g>
        </defs>
      </svg>
    </footer>
  );
}

function WordmarkPaths() {
  // Logo.tsx의 워드마크와 같은 패스(소문자 mac + 포인트)
  return (
    <>
      <path d="M155.394 104.455V39H170.138V50.1222H170.905C172.269 46.3722 174.527 43.4461 177.681 41.3438C180.834 39.2131 184.599 38.1478 188.974 38.1478C193.405 38.1478 197.141 39.2273 200.181 41.3864C203.249 43.5171 205.408 46.429 206.658 50.1222H207.34C208.789 46.4858 211.232 43.5881 214.67 41.429C218.135 39.2415 222.241 38.1478 226.985 38.1478C233.008 38.1478 237.922 40.0512 241.729 43.858C245.536 47.6648 247.439 53.2188 247.439 60.5199V104.455H231.971V62.9063C231.971 58.8438 230.891 55.875 228.732 54C226.573 52.0966 223.931 51.1449 220.806 51.1449C217.084 51.1449 214.172 52.3097 212.07 54.6392C209.996 56.9404 208.959 59.9375 208.959 63.6307V104.455H193.831V62.2671C193.831 58.8864 192.809 56.1875 190.763 54.1705C188.746 52.1535 186.104 51.1449 182.837 51.1449C180.621 51.1449 178.604 51.7131 176.786 52.8495C174.968 53.9574 173.519 55.5341 172.439 57.5796C171.36 59.5966 170.82 61.9546 170.82 64.6535V104.455H155.394ZM276.525 105.776C272.377 105.776 268.641 105.037 265.317 103.56C262.022 102.054 259.408 99.8381 257.476 96.912C255.573 93.9858 254.621 90.3779 254.621 86.0881C254.621 82.3949 255.303 79.341 256.667 76.9262C258.03 74.5114 259.891 72.5796 262.249 71.1307C264.607 69.6819 267.263 68.5881 270.218 67.8495C273.201 67.0824 276.283 66.5285 279.465 66.1875C283.3 65.7898 286.411 65.4347 288.797 65.1222C291.184 64.7813 292.917 64.2699 293.996 63.5881C295.104 62.8779 295.658 61.7841 295.658 60.3069V60.0512C295.658 56.841 294.706 54.3552 292.803 52.5938C290.9 50.8324 288.158 49.9517 284.578 49.9517C280.8 49.9517 277.803 50.7756 275.587 52.4233C273.4 54.0711 271.922 56.0171 271.155 58.2614L256.752 56.216C257.888 52.2387 259.763 48.9148 262.377 46.2444C264.99 43.5455 268.186 41.5285 271.965 40.1932C275.743 38.8296 279.919 38.1478 284.493 38.1478C287.647 38.1478 290.786 38.5171 293.911 39.2557C297.036 39.9944 299.891 41.216 302.476 42.9205C305.061 44.5966 307.135 46.8836 308.698 49.7813C310.289 52.679 311.084 56.3012 311.084 60.6478V104.455H296.255V95.4631H295.743C294.806 97.2813 293.485 98.9858 291.78 100.577C290.104 102.139 287.988 103.403 285.431 104.369C282.902 105.307 279.934 105.776 276.525 105.776ZM280.53 94.4404C283.627 94.4404 286.311 93.8296 288.584 92.608C290.857 91.358 292.604 89.7103 293.826 87.6648C295.076 85.6194 295.701 83.3893 295.701 80.9745V73.2614C295.218 73.6591 294.394 74.0285 293.229 74.3694C292.093 74.7103 290.814 75.0086 289.394 75.2642C287.973 75.5199 286.567 75.7472 285.175 75.9461C283.783 76.1449 282.576 76.3154 281.553 76.4574C279.252 76.7699 277.192 77.2813 275.374 77.9915C273.556 78.7017 272.121 79.6961 271.07 80.9745C270.019 82.2245 269.493 83.8438 269.493 85.8324C269.493 88.6733 270.53 90.8182 272.604 92.2671C274.678 93.716 277.32 94.4404 280.53 94.4404ZM349.747 105.733C343.213 105.733 337.602 104.298 332.914 101.429C328.255 98.5597 324.661 94.5966 322.133 89.5398C319.633 84.4546 318.383 78.6023 318.383 71.983C318.383 65.3353 319.661 59.4688 322.218 54.3836C324.775 49.2699 328.383 45.2927 333.042 42.4517C337.73 39.5824 343.269 38.1478 349.661 38.1478C354.974 38.1478 359.676 39.1279 363.767 41.0881C367.886 43.0199 371.167 45.7614 373.61 49.3125C376.053 52.8353 377.446 56.9546 377.786 61.6705H363.042C362.446 58.5171 361.025 55.8892 358.781 53.787C356.565 51.6563 353.596 50.591 349.875 50.591C346.721 50.591 343.951 51.4432 341.565 53.1478C339.178 54.8239 337.318 57.2387 335.982 60.3921C334.676 63.5455 334.022 67.3239 334.022 71.7273C334.022 76.1875 334.676 80.0228 335.982 83.233C337.289 86.4148 339.122 88.8722 341.48 90.6052C343.866 92.3097 346.664 93.162 349.875 93.162C352.147 93.162 354.178 92.7358 355.968 91.8836C357.786 91.0029 359.306 89.7387 360.528 88.091C361.75 86.4432 362.588 84.4404 363.042 82.0824H377.786C377.417 86.7131 376.053 90.8182 373.696 94.3978C371.338 97.9489 368.127 100.733 364.065 102.75C360.002 104.739 355.23 105.733 349.747 105.733Z" />
      <rect x="384.213" y="88.5818" width="16.1455" height="16.1455" />
    </>
  );
}
