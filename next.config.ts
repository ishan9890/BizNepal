import type { NextConfig } from "next";

/**
 * Security headers sent with every page. Each one switches on a browser protection:
 * - X-Frame-Options: other sites can't show our pages inside an <iframe> (stops "clickjacking")
 * - X-Content-Type-Options: the browser won't guess file types (stops some script tricks)
 * - Referrer-Policy: other sites only see our domain, never full URLs with tokens
 * - Permissions-Policy: we never use the camera, microphone or location
 * - Strict-Transport-Security (production): always use HTTPS for this domain
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : []),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false, // don't advertise "X-Powered-By: Next.js"
    experimental: {
    // Turbopack's disk cache can crash on exFAT/FAT32 drives (like E:). Turn it off there.
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
