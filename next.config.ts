import path from "node:path";
import type { NextConfig } from "next";

// Pin the project root: a stray package-lock.json higher up (e.g. in $HOME) otherwise confuses root detection.
const root = path.resolve(".");

// No nonces, so inline scripts stay allowed (Next needs them). That means this CSP does NOT stop an XSS
// from running or from reading localStorage (where visitor API keys live); the app avoids that by never
// rendering raw HTML. What it does block: injected plugins, <base> hijacks, framing, form posts elsewhere,
// and fetch/XHR/WebSocket to any host but this one. A nonce-based CSP would be the next step.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.google.com https://*.gstatic.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  outputFileTracingRoot: root,
  outputFileTracingIncludes: {
    "/api/moat": ["./data/runs/**/*"],
    "/api/startup": ["./data/runs/**/*"],
  }, // committed runs ship with the deploy
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
        ],
      },
      // Responses to key-carrying requests must never be cached by a browser or CDN.
      {
        source: "/api/(.*)",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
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
