import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  headers() {
    // Security headers on every response. HTTPS-only (HSTS) is already added by Vercel.
    return [
      {
        source: "/(.*)",
        headers: [
          // No other website may show these pages inside a frame (stops click-jacking on /admin and /account).
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  redirects() {
    // The Google Drive access page moved; keep old links working.
    return [{ source: "/resources", destination: "/directory", permanent: true }];
  },
  experimental: {
    serverActions: {
      // Gallery photo uploads (admin): the browser resizes each photo to well under this first.
      bodySizeLimit: "4mb",
    },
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
