import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPostsFull, getBlogPost, getRelatedPosts } from "@/lib/blog-content";
import { clinic } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return blogPostsFull.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  return {
    title: `${post.title} | Dr. Amit Aggrawal`,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
      siteName: clinic.name,
      publishedTime: new Date(post.date).toISOString(),
      authors: ["Dr. Amit Aggrawal"],
      tags: [post.category, "orthopaedics", "Noida"],
      images: [{ url: post.image, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const related = getRelatedPosts(post.slug);
  const publishedISO = new Date(post.date).toISOString();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/blog/${post.slug}#article`,
    headline: post.title,
    description: post.excerpt,
    image: `${SITE_URL}${post.image}`,
    datePublished: publishedISO,
    dateModified: publishedISO,
    inLanguage: "en-IN",
    author: {
      "@type": "Person",
      name: "Dr. Amit Aggrawal",
      jobTitle: "Orthopaedic Surgeon",
      url: `${SITE_URL}/`,
    },
    publisher: {
      "@type": "MedicalClinic",
      name: clinic.name,
      url: `${SITE_URL}/`,
    },
    mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
    articleSection: post.category,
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
        item: `${SITE_URL}/blog/${post.slug}`,
      },
    ],
  };

  return (
    <div className="blog-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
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
        <div className="blog-article-cover">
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

        {/* Body */}
        <div className="blog-article-body">
          {post.sections.map((section) => (
            <section key={section.heading} className="blog-article-section">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </section>
          ))}

          {/* Author box */}
          <aside className="blog-article-author-box">
            <div className="blog-author-avatar avatar-initials">AA</div>
            <div>
              <div className="blog-article-author-name">Dr. Amit Aggrawal</div>
              <p className="blog-article-author-bio">
                M.B.B.S, M.S (Orthopaedics) — joint replacement, spine and
                sports-injury surgeon at {clinic.name}, Sector 26, Noida.
              </p>
            </div>
          </aside>

          {/* CTA */}
          <aside className="blog-article-cta">
            <p>Living with joint or spine pain?</p>
            <div className="blog-article-cta-row">
              <a
                className="btn btn--primary blog-article-cta-btn"
                href="https://noidaorthopedicclinic.com/booking.php"
                target="_blank"
                rel="noreferrer"
              >
                Book an Appointment <span aria-hidden="true">→</span>
              </a>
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
            <h2>Keep reading</h2>
            <Link href="/blog" className="blog-related-all">
              All articles <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="blog-grid">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className="blog-post-card is-linked"
              >
                <div className="blog-post-image-block">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 767px) 92vw, (max-width: 1199px) 45vw, 380px"
                    className="blog-post-image"
                  />
                </div>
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
