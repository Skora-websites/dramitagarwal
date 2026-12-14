import type { NextConfig } from "next";

/**
 * Security headers and asset caching.
 *
 * These live here rather than in `.htaccess` because the app is served by a
 * Node process (`next start`) behind nginx; Apache never sees the request and
 * a directory config file cannot set headers on a proxied response. Anything
 * this file sets is honoured by `next start`, `next dev` and Vercel alike, so
 * the policy travels with the code.
 *
 * The Content-Security-Policy is production-only on purpose: `next dev` uses
 * eval-based source maps and would log a violation on every recompile.
 *
 * Deliberately generous in three places, because tightening them breaks the
 * measured, working site:
 * - `script-src 'unsafe-inline'` — the App Router inlines its bootstrap and
 *   RSC payload; a nonce pipeline would be the only way to drop it.
 * - `style-src 'unsafe-inline'` — the hero/burn effects write element styles.
 * - `img-src https:` — article bodies may reference remote images that the
 *   editor did not re-host.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Stop browsers guessing and stop prefetching names we do not need to leak.
  { key: "X-DNS-Prefetch-Control", value: "off" },
  // The appointment hand-off opens WhatsApp in a new window; giving it no
  // handle back to this page is the point.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  // Only the apex host has a certificate (www does not resolve), so no
  // includeSubDomains and no preload: either would strand a subdomain.
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

if (process.env.NODE_ENV === "production") {
  securityHeaders.push({
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self'",
      "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join("; "),
  });
}

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  experimental: {
    serverActions: {
      // The panel allows 5 MB images, and the default 1 MB limit would reject
      // them before the upload action ever ran. The extra room is multipart
      // overhead, not a larger file allowance.
      bodySizeLimit: "6mb",
    },
  },
  // No free framework fingerprint for scanners to key off.
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploaded article images are content-addressed by name and rarely change;
    // a day of edge caching keeps the optimizer from re-encoding them.
    minimumCacheTTL: 86400,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // The panel is authenticated and already `noindex` in its metadata.
        // This is the HTTP-level belt to that braces, and it also stops a
        // shared cache from storing draft content.
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      },
      {
        // Crawler/AI files change rarely but must never be cached for a year.
        source: "/:file(robots.txt|sitemap.xml|llms.txt|llm.txt)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        // RFC 9116 file; its own route sets the same cache policy, this keeps
        // it consistent if the route is ever replaced by a static file.
        source: "/.well-known/security.txt",
        headers: [
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              // Fingerprinted build output never changes under the same name.
              // Production only: `next dev` rewrites chunks in place under the
              // same name, so an immutable header there serves stale code after
              // a hot update — Next warns about exactly this.
              source: "/_next/static/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
