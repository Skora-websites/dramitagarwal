import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getSession } from "@/lib/admin/auth";
import { requirePage } from "@/lib/admin/guard";
import {
  blocksToHtml,
  jsonLd as serializeJsonLd,
  sanitizeBlogHtml,
} from "@/lib/admin/sanitize";
import { getBlogs } from "@/lib/admin/store";
import { SITE_URL } from "@/lib/site";

/**
 * The article as publishing would render it, with real metadata: the <head>
 * this route emits is generated from the same SEO fields the editor saves, so
 * what you check here is what the site outputs.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  // Never leak a draft's metadata to anyone who is not signed in.
  if (!(await getSession())) return { robots: { index: false, follow: false } };

  const post = getBlogs().find((item) => item.id === id);
  if (!post) return {};

  const title = post.seo.metaTitle || `${post.title} | Dr. Amit Aggrawal`;
  const description = post.seo.metaDescription || post.excerpt;
  const safeHtml = sanitizeBlogHtml(post.contentHtml || blocksToHtml(post.body ?? []));
  const canonical = post.seo.canonical || `/blog/${post.slug}`;
  const image = post.seo.ogImage || post.cover;

  return {
    title,
    description,
    alternates: { canonical },
    robots: {
      index: post.seo.index && post.status === "published",
      follow: post.seo.follow,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonical.startsWith("http") ? "" : canonical}`,
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      siteName: "Noida Orthopaedic Clinic",
      publishedTime: post.publishedAt ?? undefined,
      authors: [post.author],
      tags: post.tags,
      images: image ? [{ url: image, width: 1200, height: 630, alt: post.coverAlt || post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      images: image ? [image] : [],
    },
  };
}

export default async function AdminBlogPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePage();
  const { id } = await params;
  const post = getBlogs().find((item) => item.id === id);
  if (!post) notFound();

  const safeHtml = sanitizeBlogHtml(post.contentHtml || blocksToHtml(post.body ?? []));
  const canonical = post.seo.canonical || `/blog/${post.slug}`;
  const absolute = canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": post.seo.schemaType,
    headline: post.title,
    description: post.seo.metaDescription || post.excerpt,
    image: post.seo.ogImage || post.cover || undefined,
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Noida Orthopaedic Clinic" },
    mainEntityOfPage: absolute,
    articleSection: post.category,
    keywords: (post.seo.metaKeywords ?? "")
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean)
      .join(", "),
  };

  return (
    <div>
      <div className="admin-section-head">
        <div>
          <h1 className="admin-h1">Preview: {post.title}</h1>
          <p className="admin-lede" style={{ marginBottom: 0 }}>
            <span className={`admin-pill admin-pill--${post.status}`}>{post.status}</span>{" "}
            <span className="admin-muted">
              Draft preview — not linked from the public site.{" "}
              <Link className="admin-link" href={`/admin/blogs/${post.id}`}>
                Back to editor
              </Link>
            </span>
          </p>
        </div>
      </div>

      <section className="admin-section">
        <p className="admin-h2">Emitting</p>
        <dl className="admin-kv">
          <dt>Canonical</dt>
          <dd className="admin-mono">{absolute}</dd>
          <dt>Robots</dt>
          <dd className="admin-mono">
            {post.seo.index && post.status === "published" ? "index" : "noindex"},{" "}
            {post.seo.follow ? "follow" : "nofollow"}
          </dd>
          <dt>Structured data</dt>
          <dd className="admin-mono">{post.seo.schemaType}</dd>
          <dt>Sitemap</dt>
          <dd>
            {post.seo.inSitemap && post.status === "published"
              ? "Listed after the next sitemap build"
              : "Excluded"}
          </dd>
        </dl>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </section>

      <article className="admin-section">
        <header>
          <p className="admin-hint" style={{ textTransform: "uppercase", letterSpacing: "0.12em" }}>
            {post.category} · {post.readTime} · {post.author}
          </p>
          <h2 className="admin-h1" style={{ marginBottom: 10 }}>
            {post.title}
          </h2>
          <p className="admin-lede">{post.excerpt}</p>
        </header>

        {post.cover ? (
          <figure style={{ margin: "0 0 22px" }}>
            <Image
              src={post.cover}
              alt={post.coverAlt || post.title}
              width={1600}
              height={900}
              sizes="(max-width: 991px) 92vw, 900px"
              style={{ width: "100%", height: "auto", borderRadius: 14 }}
            />
          </figure>
        ) : null}

        <div className="admin-article">
          {safeHtml ? (
            // Sanitised once more here, exactly as the public page does it.
            <div
              className="blog-article-richtext"
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
          ) : (
            <p className="admin-hint">
              This article has no body yet. Write or paste into the editor to see it
              here.
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
