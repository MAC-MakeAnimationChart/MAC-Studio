import type { Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { Toaster } from "@/components/ui/Toast";
import { SessionRestore } from "@/components/session-restore";
import { StorageCleanup } from "@/components/storage-cleanup";
import { LAYOUT_METADATA } from "@/lib/seo";
import "./globals.css";

// Screens come from the designer's publishing source (docs/design-system/DESIGN.md).
// Each page renders its own header and footer (components/sections/SiteHeader, SiteFooter, or PageShell),
// so this layout only holds the font, the theme boot script, the toasts and the app-wide side effects.

// Pretendard Variable (SIL Open Font License), served from the npm package.
const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

// Title, description, Open Graph and the rest of the search settings live in lib/seo.ts.
export const metadata = LAYOUT_METADATA;

export const viewport: Viewport = {
  colorScheme: "light dark",
};

// Light/dark: the saved choice is applied before the first paint so the page never flashes
// (same key as components/ui/ThemeToggle). Default is light.
const THEME_BOOT = `try{var t=localStorage.getItem("mac-theme");if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-theme="light" suppressHydrationWarning className={`${pretendard.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        {children}
        <Toaster />
        <StorageCleanup />
        <SessionRestore />
        <Analytics />
      </body>
    </html>
  );
}
