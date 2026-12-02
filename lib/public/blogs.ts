/**
 * Read-only view of the CMS for the public blog pages.
 *
 * Only published posts are ever returned. HTML is sanitised again here — what is
 * stored is already clean, but the render path should never trust that.
 */

import { plainExcerpt, sanitizeBlogHtml } from "@/lib/admin/sanitize";
import { getBlogs } from "@/lib/admin/store";
import type { BlogRecord } from "@/lib/admin/types";

export interface PublicPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  dateIso: string;
  image: string;
  readTime: string;
  author: string;
  html: string;
  seo: BlogRecord["seo"];
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function toPublic(post: BlogRecord): PublicPost {
  const published = post.publishedAt ?? post.createdAt;
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt || plainExcerpt(post.contentHtml ?? "", 160),
    category: post.category,
    date: dateFormat.format(new Date(published)),
    dateIso: published,
    image: post.cover,
    readTime: post.readTime,
    author: post.author,
    html: sanitizeBlogHtml(post.contentHtml ?? ""),
    seo: post.seo,
  };
}

/** Published posts, newest first. */
export function getPublishedPosts(): PublicPost[] {
  return getBlogs()
    .filter((post) => post.status === "published")
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .map(toPublic);
}

export function getPublishedPost(slug: string): PublicPost | undefined {
  return getPublishedPosts().find((post) => post.slug === slug);
}

export function getPublishedSlugs(): string[] {
  return getPublishedPosts().map((post) => post.slug);
}

/** Same-category first, then the rest — for the "keep reading" strip. */
export function getRelatedPublicPosts(slug: string, count = 3): PublicPost[] {
  const all = getPublishedPosts();
  const current = all.find((post) => post.slug === slug);
  const others = all.filter((post) => post.slug !== slug);
  if (!current) return others.slice(0, count);
  const same = others.filter((post) => post.category === current.category);
  const rest = others.filter((post) => post.category !== current.category);
  return [...same, ...rest].slice(0, count);
}

/* ---------------------------- metadata helpers --------------------------- */

/** Title tag value: the SEO title, else the blog title; site suffix appended. */
export function titleFor(post: PublicPost): string {
  const base = post.seo.metaTitle?.trim() || post.title;
  return `${base} | Dr. Amit Aggrawal`;
}

/**
 * Description: the SEO description, else a 160-character plain-text excerpt —
 * the summary the author wrote, or the opening of the body when there is none.
 */
export function descriptionFor(post: PublicPost): string {
  const custom = post.seo.metaDescription?.trim();
  if (custom) return custom;
  return plainExcerpt(post.excerpt?.trim() || post.html, 160);
}

/** Keywords split into an array, or [] when the field is empty. */
export function keywordsFor(post: PublicPost): string[] {
  return (post.seo.metaKeywords ?? "")
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);
}

export function canonicalFor(post: PublicPost): string {
  const custom = post.seo.canonical?.trim();
  return custom || `/blog/${post.slug}`;
}
