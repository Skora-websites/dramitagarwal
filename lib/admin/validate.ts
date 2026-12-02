/**
 * Input cleaning and the friendly "SEO checks". These run on the server for
 * every mutation; the client mirrors a few of them for instant feedback but is
 * never trusted.
 */

import type { BlogRecord, ContentStatus } from "@/lib/admin/types";

export const MAX = {
  title: 120,
  slug: 90,
  excerpt: 320,
  metaTitle: 70,
  metaDescription: 200,
  caption: 80,
  alt: 160,
  paragraph: 4000,
} as const;

/** Strip control characters, collapse runs of blank space, trim, cap length. */
export function cleanText(value: unknown, max: number = MAX.paragraph): string {
  if (typeof value !== "string") return "";
  return value
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export function cleanSingleLine(value: unknown, max: number = MAX.title): string {
  return cleanText(value, max).replace(/\s*\n+\s*/g, " ");
}

export function slugify(value: string): string {
  return value
    // Decompose then drop the combining marks: é → e, ñ → n, ü → u.
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[æǽ]/g, "ae")
    .replace(/ø/g, "o")
    .replace(/œ/g, "oe")
    .replace(/ł/g, "l")
    .replace(/đ/g, "d")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX.slug);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= MAX.slug;
}

/** Site-relative path or absolute http(s) URL — nothing else gets through. */
export function cleanUrl(value: unknown, max: number = 400): string {
  const raw = cleanSingleLine(value, max);
  if (!raw) return "";
  if (raw.startsWith("/")) {
    return raw.includes("..") ? "" : raw;
  }
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

/** Absolute URL for canonical/OG fields: an absolute http(s) URL or a path. */
export function cleanHref(value: unknown): string {
  return cleanUrl(value);
}

export function cleanImagePath(value: unknown): string {
  return cleanUrl(value);
}

export function cleanEmail(value: unknown): string {
  const email = cleanSingleLine(value, 160).toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : "";
}

export function parseStatus(value: unknown): ContentStatus {
  return value === "published" || value === "scheduled" ? value : "draft";
}

export function parseBoolean(value: unknown, fallback = false): boolean {
  if (value === true || value === "true" || value === "on") return true;
  if (value === false || value === "false" || value === "off") return false;
  return fallback;
}

export function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((tag) => cleanSingleLine(tag, 30))
      .filter(Boolean)
      .slice(0, 8);
  }
  return cleanSingleLine(value, 240)
    .split(",")
    .map((tag) => tag.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, 8);
}

/** Keeps slugs unique without silently renaming the one being edited. */
export function uniqueSlug(
  desired: string,
  posts: BlogRecord[],
  excludeId?: string,
): string {
  const base = slugify(desired) || "untitled";
  const taken = new Set(
    posts.filter((post) => post.id !== excludeId).map((post) => post.slug),
  );
  if (!taken.has(base)) return base;
  let index = 2;
  while (taken.has(`${base}-${index}`)) index += 1;
  return `${base}-${index}`;
}

export function isoOrNull(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/* -------------------------------------------------------------------------- */
/*                                  SEO checks                                */
/* -------------------------------------------------------------------------- */

export type SeoCheck = {
  level: "warn" | "info";
  field: string;
  message: string;
};

/**
 * Suggestions, not a ranking guarantee — the panel says so next to them.
 */
export function seoChecks(post: BlogRecord): SeoCheck[] {
  const checks: SeoCheck[] = [];
  const { seo } = post;
  const metaTitle = seo.metaTitle || post.title;

  if (!post.slug) {
    checks.push({ level: "warn", field: "slug", message: "Post has no slug yet." });
  }
  if (metaTitle.length < 30) {
    checks.push({
      level: "info",
      field: "metaTitle",
      message: "Meta title is short — around 30–60 characters usually reads better in results.",
    });
  }
  if (metaTitle.length > 60) {
    checks.push({
      level: "info",
      field: "metaTitle",
      message: "Meta title is over 60 characters and may be truncated in search results.",
    });
  }
  if (!seo.metaDescription) {
    checks.push({
      level: "warn",
      field: "metaDescription",
      message: "No meta description — search engines will invent one from the page.",
    });
  } else if (seo.metaDescription.length > 160) {
    checks.push({
      level: "info",
      field: "metaDescription",
      message: "Meta description is over 160 characters and may be cut off.",
    });
  }
  if (!post.excerpt) {
    checks.push({
      level: "warn",
      field: "excerpt",
      message: "No excerpt — it is used on cards, in social previews and as a fallback description.",
    });
  }
  if (!seo.ogImage && !post.cover) {
    checks.push({
      level: "warn",
      field: "ogImage",
      message: "No share image for link previews.",
    });
  }
  if (!post.cover) {
    checks.push({
      level: "info",
      field: "cover",
      message: "No cover image — the article header will be text only.",
    });
  }
  if (!post.body.length) {
    checks.push({
      level: "warn",
      field: "body",
      message: "The article body is empty.",
    });
  }
  if (post.status !== "published") {
    checks.push({
      level: "info",
      field: "status",
      message: "Not published yet, so this article is not in the sitemap or indexable set.",
    });
  }
  if (!seo.index) {
    checks.push({
      level: "info",
      field: "index",
      message: "Indexing is off for this post.",
    });
  }
  if (seo.canonical && !seo.canonical.startsWith("/") && !seo.canonical.startsWith("http")) {
    checks.push({
      level: "warn",
      field: "canonical",
      message: "Canonical URL should be a site path or a full http(s) URL.",
    });
  }

  return checks;
}

/** Character guidance shared by the editor and the preview. */
export function counter(value: string, idealMax: number) {
  return { count: value.length, max: idealMax, over: value.length > idealMax };
}
