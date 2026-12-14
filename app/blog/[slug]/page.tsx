import { BookLink } from "@/components/ui/BookLink";
import KineticText from "@/components/ui/kinetic-text";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clinic } from "@/lib/content";
import { SHARE_IMAGE, SITE_URL } from "@/lib/site";
import { jsonLd } from "@/lib/admin/sanitize";
import {
  canonicalFor,
  descriptionFor,
  getPublishedPost,
  getRelatedPublicPosts,
  keywordsFor,
  titleFor,
} from "@/lib/public/blogs";

/** Posts are edited in the admin panel; refresh the cached pages soon after. */
export const revalidate = 60;

export function generateStaticParams() {
  return []; // rendered on demand so a newly published post is live immediately
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPublishedPost(slug);
  if (!post) return {};

  // title: the meta title when set, else the blog title — no site suffix.
  // description: metaDescription, else a 160-char plain-text excerpt.
  // keywords: omitted entirely when empty — never an empty tag.
  const keywords = keywordsFor(post);
  const title = titleFor(post);
  const description = descriptionFor(post);
  const canonical = canonicalFor(post);
  const image = post.seo.ogImage || post.image;

  return {
    title,
    description,
    // Set explicitly so an empty blog never inherits the site-wide defaults.
    keywords,
    alternates: { canonical },
    robots: {
      index: post.seo.index,
      follow: post.seo.follow,
    },
    openGraph: {
      type: "article",
      url: canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`,
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      siteName: clinic.name,
      publishedTime: post.dateIso,
      authors: [post.author],
      tags: [post.category, ...keywords, "orthopaedics", "Noida"],
      // No width/height here: the cover files are not all 1200×630, and a wrong
      // declared size makes some networks letterbox or reject the card.
      images: image ? [{ url: image, alt: post.title }] : [{ ...SHARE_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      images: image ? [image] : [SHARE_IMAGE.url],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPublishedPost(slug);
  if (!post) notFound();

  const related = getRelatedPublicPosts(post.slug);
  const publishedISO = post.dateIso;
  const canonical = canonicalFor(post);
  const description = descriptionFor(post);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}${canonical.startsWith("http") ? "" : canonical}#article`,
    headline: post.seo.metaTitle || post.title,
    description,
    image: post.image ? `${SITE_URL}${post.image}` : undefined,
    datePublished: publishedISO,
    dateModified: publishedISO,
    inLanguage: "en-IN",
    author: {
      "@type": "Person",
      name: "Dr. Amit Aggrawal",
      jobTitle: "Sports Injury Orthopaedic Surgeon",
      url: `${SITE_URL}/`,
    },
    publisher: {
      "@type": "MedicalClinic",
      name: clinic.name,
      url: `${SITE_URL}/`,
    },
    mainEntityOfPage: canonical.startsWith("http")
      ? canonical
      : `${SITE_URL}${canonical}`,
    articleSection: post.category,
    keywords: keywordsFor(post).join(", ") || undefined,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: canonical.startsWith("http") ? canonical : `${SITE_URL}${canonical}`,
      },
    ],
  };

  return (
    <div className="blog-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd) }}
      />

      <article className="blog-article">
        {/* Header */}
        <header className="blog-article-header">
          <div className="blog-article-header-inner">
            <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/blog">Blog</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="is-current">
                {post.category}
              </span>
            </nav>

            <div className="blog-card-meta">
              <span className="blog-pill">{post.category}</span>
              <span className="blog-card-dot" aria-hidden="true" />
              <span className="blog-card-read">{post.date}</span>
              <span className="blog-card-dot" aria-hidden="true" />
              <span className="blog-card-read">{post.readTime}</span>
            </div>

            <h1 className="blog-article-title">{post.title}</h1>
            <p className="blog-article-standfirst">{post.excerpt}</p>

            <div className="blog-author-row">
              <div className="blog-author-avatar avatar-initials">AA</div>
              <div className="blog-author-details">
                <div className="blog-author-name">Dr. Amit Aggrawal</div>
                <div className="blog-author-tag">
                  M.S (Orthopaedics) · {clinic.name}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Cover image */}
        {post.image ? (
          <div className="blog-article-cover" data-cinema-reveal="curtain">
            <Image
              src={post.image}
              alt={post.title}
              width={1600}
              height={900}
              priority
              sizes="(max-width: 991px) 100vw, 1160px"
              className="blog-article-cover-img"
            />
          </div>
        ) : null}

        {/* Body — sanitised in lib/public/blogs before it reaches the DOM. */}
        <div className="blog-article-body">
          <div
            className="blog-article-richtext"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {/* Author box */}
          <aside className="blog-article-author-box" data-cinema-reveal="lift">
            <div className="blog-author-avatar avatar-initials">AA</div>
            <div>
              <div className="blog-article-author-name">Dr. Amit Aggrawal</div>
              <p className="blog-article-author-bio">
                M.B.B.S, M.S (Orthopaedics) — ACL, knee and shoulder sports-injury
                surgeon at {clinic.name}, Sector 26, Noida.
              </p>
            </div>
          </aside>

          {/* CTA */}
          <aside className="blog-article-cta" data-cinema-reveal="lift">
            <p>Injured on the field or court?</p>
            <div className="blog-article-cta-row">
              <BookLink className="btn btn--primary blog-article-cta-btn">
                Book an Appointment <span aria-hidden="true">→</span>
              </BookLink>
              <a className="blog-article-cta-phone" href={clinic.phoneHref}>
                {clinic.phone}
              </a>
            </div>
          </aside>
        </div>
      </article>

      {/* Related */}
      <section className="blog-related" aria-label="Related articles">
        <div className="blog-related-inner">
          <div className="blog-related-head">
            <h2>
              <KineticText text="Keep reading" mode="cinema" />
            </h2>
            <Link href="/blog" className="blog-related-all" data-cinema-reveal="float">
              All articles <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="blog-grid">
            {related.map((item, index) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="blog-post-card is-linked"
                data-cinema-reveal="lift"
                style={
                  { "--reveal-delay": `${index * 80}ms` } as React.CSSProperties
                }
              >
                {item.image ? (
                  <div className="blog-post-image-block">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="(max-width: 767px) 92vw, (max-width: 1199px) 45vw, 380px"
                      className="blog-post-image"
                    />
                  </div>
                ) : null}
                <div className="blog-post-body">
                  <div className="blog-card-meta">
                    <span className="blog-pill">{item.category}</span>
                    <span className="blog-card-dot" aria-hidden="true" />
                    <span className="blog-card-read">{item.readTime}</span>
                  </div>
                  <h3 className="blog-post-title">{item.title}</h3>
                  <p className="blog-post-excerpt">{item.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
