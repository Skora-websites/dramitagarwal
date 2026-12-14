import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/public/blogs";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

/**
 * The public, indexable URLs only: the home page, the journal index and every
 * published post whose SEO panel ticks "include in sitemap".
 *
 * `lastModified` is a real content date, not `new Date()`. A sitemap that
 * reports the build time for unchanging pages teaches crawlers that `lastmod`
 * is noise, and they start ignoring it for the pages where it is true.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPublishedPosts().filter((post) => post.seo.inSitemap);
  const newest = posts.reduce<string | null>(
    (latest, post) => (!latest || post.dateIso > latest ? post.dateIso : latest),
    null,
  );
  // Home and journal are only as fresh as the newest article they list.
  const indexLastModified = newest ? new Date(newest) : undefined;

  return [
    {
      // Matches the canonical exactly: Next resolves "/" to the bare origin,
      // and a sitemap that disagrees by one slash reads as a duplicate URL.
      url: SITE_URL,
      lastModified: indexLastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: indexLastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // Policies are static, indexable and low priority: they rarely change and
    // are only interesting to a visitor who is already looking for them.
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.dateIso),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
