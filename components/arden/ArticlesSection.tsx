import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import KineticText from "@/components/ui/kinetic-text";
import type { BlogPostFull } from "@/lib/blog-content";

/**
 * Home journal block. Three cards, marked up with the /blog listing's own
 * card classes (blog-grid / blog-post-card), so the front page and the
 * journal index share one card design instead of drifting apart.
 *
 * The posts come from /admin (data/home-articles.json), padded with the
 * newest pieces — see lib/home-articles.ts.
 */
export default function ArticlesSection({ posts }: { posts: BlogPostFull[] }) {
  if (!posts.length) return null;

  return (
    <section className="home-article" id="journal">
      <div className="container">
        <div className="page-vertical-padding">
          <div className="home-article-content-wrapper">
            <div className="home-article-top-block section-top-block-gsap-animation">
              <div className="home-article-caption" data-cinema-reveal="caption">
                Articles
              </div>
              <div className="home-article-section-title-block">
                <h2>
                  <KineticText
                    text="Orthopaedic Insights & Joint Health"
                    mode="cinema"
                  />
                </h2>
              </div>
            </div>
            <div className="blog-grid home-article-grid">
              {posts.map((post, index) => (
                <Link
                  href={`/blog/${post.slug}`}
                  key={post.slug}
                  className="blog-post-card"
                  data-cinema-reveal="card-3d"
                  style={
                    { "--reveal-delay": `${index * 120}ms` } as CSSProperties
                  }
                >
                  {post.image ? (
                    <div
                      className="blog-post-image-block"
                      data-cinema-reveal="wipe-up"
                      style={
                        {
                          "--reveal-delay": `${index * 120 + 70}ms`,
                        } as CSSProperties
                      }
                    >
                      <Image
                        src={post.image}
                        alt={post.title}
                        fill
                        loading="eager"
                        sizes="(max-width: 767px) 92vw, (max-width: 1199px) 45vw, 380px"
                        className="blog-post-image"
                      />
                    </div>
                  ) : null}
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
                        <div className="blog-author-name">
                          Dr. Amit Aggrawal
                        </div>
                        <div className="blog-author-tag">{post.date}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
