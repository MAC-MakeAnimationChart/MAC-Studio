import type { NextConfig } from "next";

// Backend origin (server-side only, never sent to the browser). The browser calls this site's own
// /api/v1/*, and the Next.js server forwards it to the backend (see rewrites below). Read at build time.
const BE_ORIGIN = process.env.BE_ORIGIN?.replace(/\/+$/, "");
const realBackend = process.env.NEXT_PUBLIC_IS_MOCK === "false";

if (realBackend && !BE_ORIGIN && !process.env.NEXT_PUBLIC_API_BASE) {
  throw new Error(
    "NEXT_PUBLIC_IS_MOCK=false needs BE_ORIGIN (the backend origin, e.g. http://localhost:8080) so the site can forward /api/v1/* to it.",
  );
}
// An unset switch means the in-browser mock login. That is right for local work but wrong for a live site.
if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_IS_MOCK === undefined) {
  console.warn("[mac-studio] NEXT_PUBLIC_IS_MOCK is not set: this build uses the in-browser mock login, not the backend.");
}

const nextConfig: NextConfig = {
  // The AWS deploy (.github/workflows/deploy.yml) builds a self-contained server folder with NEXT_OUTPUT=standalone.
  // It is opt-in because `next start` (npm start, npm run seo:check) does not work with this output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
  // Old addresses keep working after the redesign (12/05): the price page became the usage guide,
  // the data guide moved under /guide/data, and the upload-to-editor flow lives on /start.
  async redirects() {
    return [
      { source: "/pricing", destination: "/usage", permanent: true },
      { source: "/guide", destination: "/guide/data", permanent: true },
      { source: "/studio/editor", destination: "/start", permanent: false },
      { source: "/studio/loading", destination: "/start", permanent: false },
    ];
  },
  // Only account and save work needs the backend; everything else (reading files, drawing, exporting)
  // stays in the browser. Those backend calls go browser -> this server -> backend, so they are
  // same-origin: the refresh cookie needs no cookie-domain setup and the backend needs no CORS for them.
  async rewrites() {
    return BE_ORIGIN ? [{ source: "/api/v1/:path*", destination: `${BE_ORIGIN}/api/v1/:path*` }] : [];
  },
  // The rewrite above buffers the request body (default 10MB) before forwarding. A saved dataset is the whole table as JSON
  // (a 10MB CSV is about 14MB), so raise it to the backend's request limit (20MB). Without this the proxy cuts the body and answers 500.
  experimental: { proxyClientMaxBodySize: "20mb" },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
