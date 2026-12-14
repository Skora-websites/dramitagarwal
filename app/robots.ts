import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Crawler policy.
 *
 * Everything public is crawlable, AI crawlers included (that is the owner's
 * choice: the clinic wants its facts and articles citable).
 *
 * `/admin` is deliberately *not* disallowed. Disallow would stop a crawler
 * from fetching the page and therefore from ever reading the `noindex` those
 * pages carry, which is the directive that actually matters; and the panel is
 * protected by a session check in `proxy.ts` regardless, so crawling it leaks
 * nothing but a redirect to the login screen.
 *
 * There is no `/api` route left in the app, so no rule is written for one.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    // Absolute and on the canonical origin; the sitemap and every canonical
    // tag use the same host.
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
