/**
 * Canonical origin for the site. Set NEXT_PUBLIC_SITE_URL in the hosting
 * environment to override; the fallback keeps the existing clinic domain.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://noidaorthopedicclinic.com"
).replace(/\/+$/, "");
