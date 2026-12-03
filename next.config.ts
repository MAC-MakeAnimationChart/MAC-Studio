import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The AWS deploy (.github/workflows/deploy.yml) builds a self-contained server folder with NEXT_OUTPUT=standalone.
  // It is opt-in because `next start` (npm start, npm run seo:check) does not work with this output.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: true,
  partialPrefetching: true,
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
