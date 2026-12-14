/**
 * Canonical origin for the site. Set NEXT_PUBLIC_SITE_URL in the hosting
 * environment to override; the fallback keeps the existing clinic domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://sportswaladoctor.com"
).replace(/\/+$/, "");

/**
 * The social share card, drawn by `app/opengraph-image.tsx`. Every public page
 * names it explicitly, so the tag is present even on pages that override the
 * rest of their Open Graph block, and it is absolute rather than relative to
 * whichever host answered the request.
 */
export const SHARE_IMAGE = {
  url: `${SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "Dr. Amit Aggrawal — sports injury surgeon at Sports Wala Doctor, Sector 26, Noida",
} as const;
