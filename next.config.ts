import path from "node:path";
import type { NextConfig } from "next";

// Pin the project root: a stray package-lock.json higher up (e.g. in $HOME) otherwise confuses root detection.
const root = path.resolve(".");

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { "/api/moat": ["./data/runs/**/*"] }, // committed runs ship with the deploy
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
