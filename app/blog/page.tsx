import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import KineticGrid from "@/components/ui/kinetic-grid";
import { getPublishedPosts } from "@/lib/public/blogs";
import { keywordsOf, pageSeoFor } from "@/lib/public/site";
import { jsonLd } from "@/lib/admin/sanitize";
import { SHARE_IMAGE, SITE_URL } from "@/lib/site";

/** The blog listing's search appearance, edited under Settings → Page SEO. */
export function generateMetadata(): Metadata {
  const seo = pageSeoFor("blog");
  return {
    title: seo.title,
    description: seo.description,
    keywords: keywordsOf(seo),
    alternates: { canonical: seo.canonical || "/blog" },
    robots: { index: seo.index, follow: seo.follow },
    openGraph: {
      type: "website",
      url: seo.canonical || "/blog",
      title: seo.title,
      description: seo.description,
      images: [{ ...SHARE_IMAGE }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [SHARE_IMAGE.url],
    },
  };
}

const PER_PAGE = 6;

/** Content is edited in the admin panel, so re-read it on a short cycle. */
export const revalidate = 60;

const categories = [
  "All",
  "ACL & Knee",
  "Shoulder Care",
  "Sports Medicine",
  "Recovery & Rehab",
];

function href(category: string, page: number) {
  const params = new URLSearchParams();
  if (category !== "All") params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawCategory = Array.isArray(params.category)
    ? params.category[0]
    : params.category;

  const category =
    rawCategory && categories.includes(rawCategory) ? rawCategory : "All";

  const requested = Number.parseInt(rawPage ?? "1", 10);
  const page = Number.isFinite(requested) && requested > 0 ? requested : 1;

  // Only published posts from the CMS are public.
  const blogPosts = getPublishedPosts();
  const pool =
    category === "All"
      ? blogPosts
      : blogPosts.filter((post) => post.category === category);

  // Page 1 devotes its first slot to the featured card, so it shows one extra
  // post; later pages carry a full PER_PAGE without repeating anything.
  const totalPages = Math.max(
    1,
    1 + Math.ceil(Math.max(0, pool.length - 1 - PER_PAGE) / PER_PAGE),
  );
  const current = Math.min(page, totalPages);
  const offset = PER_PAGE + 1;
  const pageItems =
    current === 1
      ? pool.slice(0, offset)
      : pool.slice(offset + (current - 2) * PER_PAGE, offset + (current - 1) * PER_PAGE);
  const featured = current === 1 && pageItems.length > 0 ? pageItems[0] : null;
  const posts = current === 1 ? pageItems.slice(1) : pageItems;

  // The listing is a Blog, not a single article. Naming its posts lets a search
  // engine connect the index to the articles it already ranks individually.
  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    name: "Sports Injury Journal — Dr. Amit Aggrawal",
    description:
      "Plain-language articles on ACL, knee and shoulder injuries, and return to play, written by Dr. Amit Aggrawal at Sports Wala Doctor, Noida.",
    url: `${SITE_URL}/blog`,
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE_URL}/#clinic` },
    blogPost: blogPosts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.dateIso,
      author: { "@type": "Person", name: post.author },
    })),
  };

  return (
    <div className="blog-main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(blogJsonLd) }}
      />
      {/* Hero — same teal-blue gradient + interactive animated grid as home */}
      <section className="blog-hero">
        <KineticGrid className="blog-hero-grid" />
        <div className="blog-hero-texture" aria-hidden="true" />
        <div className="blog-hero-veil" aria-hidden="true" />
        <div className="blog-hero-inner">
          <div className="blog-hero-caption">
            <span className="blog-hero-caption-dot" aria-hidden="true" />
            The Journal
          </div>
          <h1 className="blog-hero-title">
            Sports Injury Insights
            <br />
            &amp; Return to Play
          </h1>
          <p className="blog-hero-description">
            Plain-language articles on ACL, knee and shoulder injuries, and
            return to play — written for athletes, not textbooks.
          </p>
          <nav className="blog-filter" aria-label="Article categories">
            {categories.map((item) => (
              <Link
                key={item}
                href={href(item, 1)}
                className={`blog-filter-pill${item === category ? " is-active" : ""}`}
                aria-current={item === category ? "true" : undefined}
              >
                {item}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="blog-content">
        <div className="container">
          <div className="page-vertical-padding">
            {featured ? (
              <Link
                href={`/blog/${featured.slug}`}
                className="blog-featured-card"
                data-cinema-reveal="lift"
                aria-label={featured.title}
              >
                <div className="blog-featured-image-block" data-cinema-reveal="curtain">
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    priority
                    sizes="(max-width: 991px) 92vw, 1160px"
                    className="blog-featured-image image-gsap-animation anim-parallax"
                  />
                </div>
                <div className="blog-featured-content">
                  <div className="blog-card-meta">
                    <span className="blog-pill">{featured.category}</span>
                    <span className="blog-card-dot" aria-hidden="true" />
                    <span className="blog-card-read">{featured.date}</span>
                    <span className="blog-card-dot" aria-hidden="true" />
                    <span className="blog-card-read">{featured.readTime}</span>
                  </div>
                  <h2 className="blog-featured-title">{featured.title}</h2>
                  <p className="blog-featured-excerpt">{featured.excerpt}</p>
                  <div className="blog-author-row">
                    <div className="blog-author-avatar avatar-initials">AA</div>
                    <div className="blog-author-details">
                      <div className="blog-author-name">Dr. Amit Aggrawal</div>
                      <div className="blog-author-tag">
                        M.S (Orthopaedics) · Sports Wala Doctor
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="blog-empty">
                <h2 className="blog-featured-title">
                  {category === "All"
                    ? "The journal is being written."
                    : `Nothing in “${category}” yet.`}
                </h2>
                <p className="blog-featured-excerpt">
                  {category === "All"
                    ? "Articles on ACL, knee and shoulder injuries are published as they are written. Check back soon, or call the clinic in the meantime."
                    : "No articles in this category yet — choose “All” above to see everything that is published."}
                </p>
              </div>
            )}

            {posts.length > 0 ? (
              <div className="blog-grid">
                {posts.map((post, index) => (
                  <Link
                    href={`/blog/${post.slug}`}
                    className="blog-post-card"
                    data-cinema-reveal="card-3d"
                    key={post.title}
                    style={
                      { "--reveal-delay": `${index * 110}ms` } as React.CSSProperties
                    }
                  >
                    <div
                      className="blog-post-image-block"
                      data-cinema-reveal="wipe-up"
                      style={
                        {
                          "--reveal-delay": `${index * 110 + 70}ms`,
                        } as React.CSSProperties
                      }
                    >
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        sizes="(max-width: 767px) 92vw, (max-width: 1199px) 45vw, 380px"
                        className="blog-post-image"
                      />
                    </div>
                    <div className="blog-post-body">
                      <div className="blog-card-meta">
                        <span className="blog-pill">{post.category}</span>
                        <span className="blog-card-dot" aria-hidden="true" />
                        <span className="blog-card-read">{post.readTime}</span>
                      </div>
                      <h3 className="blog-post-title">{post.title}</h3>
                      <p className="blog-post-excerpt">{post.excerpt}</p>
                      <div className="blog-author-row is-compact">
                        <div className="blog-author-avatar avatar-initials">
                          AA
                        </div>
                        <div className="blog-author-details">
                          <div className="blog-author-name">Dr. Amit Aggrawal</div>
                          <div className="blog-author-tag">{post.date}</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}

            {totalPages > 1 ? (
              <nav className="blog-pagination" aria-label="Blog pages">
                <Link
                  href={href(category, Math.max(1, current - 1))}
                  className={`blog-pagination-arrow${current === 1 ? " is-disabled" : ""}`}
                  aria-disabled={current === 1}
                  aria-label="Previous page"
                >
                  ← Prev
                </Link>
                <div className="blog-pagination-numbers">
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <Link
                      key={i}
                      href={href(category, i + 1)}
                      className={`blog-pagination-number${i + 1 === current ? " is-current" : ""}`}
                      aria-current={i + 1 === current ? "page" : undefined}
                    >
                      {i + 1}
                    </Link>
                  ))}
                </div>
                <Link
                  href={href(category, Math.min(totalPages, current + 1))}
                  className={`blog-pagination-arrow${current === totalPages ? " is-disabled" : ""}`}
                  aria-disabled={current === totalPages}
                  aria-label="Next page"
                >
                  Next →
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
