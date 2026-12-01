import Image from "next/image";
import Link from "next/link";
import type { BlogPostFull } from "@/lib/blog-content";

/**
 * Home journal block. The three posts come from /admin (data/home-articles.json),
 * so whatever the clinic picks there is what appears here.
 */
export default function ArticlesSection({ posts }: { posts: BlogPostFull[] }) {
  const [first, feature, third] = posts;
  if (!first || !feature || !third) return null;

  return (
    <section className="home-article" id="journal">
      <div className="container">
        <div className="page-vertical-padding">
          <div className="home-article-content-wrapper">
            <div className="home-article-top-block section-top-block-gsap-animation">
              <div className="home-article-caption">Articles</div>
              <div className="home-article-section-title-block">
                <h2>Orthopaedic Insights &amp; Joint Health</h2>
              </div>
            </div>
            <div className="home-article-card-block anim-stagger">
              <div className="home-article-cards-wrapper">
                <Link
                  href={`/blog/${first.slug}`}
                  aria-label={first.title}
                  className="article-card w-inline-block"
                >
                  <div className="article-card-image-block">
                    <Image
                      src={first.image}
                      alt={first.title}
                      fill
                      sizes="(max-width: 767px) 92vw, 420px"
                      className="article-image"
                    />
                  </div>
                  <div className="article-card-content-block">
                    <div className="article-card-date">{first.date}</div>
                    <div className="article-card-title">{first.title}</div>
                    <div className="article-card-description">
                      {first.excerpt}
                    </div>
                  </div>
                </Link>
              </div>
              <div className="home-article-cards-wrapper feature-card">
                <Link
                  href={`/blog/${feature.slug}`}
                  aria-label={feature.title}
                  className="home-article-feature-card w-inline-block"
                >
                  <div className="article-feature-card-image-block anim-clip">
                    <Image
                      src={feature.image}
                      alt={feature.title}
                      fill
                      sizes="(max-width: 767px) 92vw, 620px"
                      className="article-image"
                    />
                    <div className="article-card-overlay" />
                  </div>
                  <div className="article-feature-card-title-block">
                    <div>{feature.title}</div>
                  </div>
                </Link>
              </div>
              <div className="home-article-cards-wrapper">
                <Link
                  href={`/blog/${third.slug}`}
                  aria-label={third.title}
                  className="article-card w-inline-block"
                >
                  <div className="article-card-image-block">
                    <Image
                      src={third.image}
                      alt={third.title}
                      fill
                      sizes="(max-width: 767px) 92vw, 420px"
                      className="article-image"
                    />
                  </div>
                  <div className="article-card-content-block">
                    <div className="article-card-date">{third.date}</div>
                    <div className="article-card-title">{third.title}</div>
                    <div className="article-card-description">
                      {third.excerpt}
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
