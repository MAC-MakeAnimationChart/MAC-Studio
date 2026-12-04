import type { NextConfig } from "next";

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
