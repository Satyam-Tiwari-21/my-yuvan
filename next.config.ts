import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
