import type { CSSProperties } from "react";
import Image from "next/image";
import KineticText from "@/components/ui/kinetic-text";
import { reviewRating } from "@/lib/content";
import type { PublicTestimonial } from "@/lib/public/site";
import GradientNoise from "@/components/ui/gradient-noise";
import { Stars } from "./icons";

const GOOGLE_FALLBACK =
  "https://www.google.com/maps/search/?api=1&query=Dr+Amit+Aggrawal+Noida";

/** "Moni Rithik" → "MR". Two letters read better than one at this size. */
function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Every card is a link to that review on Google, where the full text lives. */
const linkProps = (review: PublicTestimonial) => ({
  href: review.href || GOOGLE_FALLBACK,
  target: "_blank",
  rel: "noopener noreferrer",
  title: "Read the full review on Google",
  "aria-label": `Read ${review.name}'s review on Google (opens in a new tab)`,
});

function ReviewCard({ item }: { item: PublicTestimonial }) {
  return (
    <a {...linkProps(item)} className="tst-card">
      <div className="tst-card-top">
        <span className="tst-stars">
          <Stars count={5} className="icon-14px" />
        </span>
        <span className="tst-google">Google</span>
      </div>
      <p className="tst-card-quote">“{item.quote}”</p>
      <div className="tst-card-foot">
        <span className="tst-avatar" aria-hidden="true">
          {initialsOf(item.name)}
        </span>
        <span className="tst-who">
          <span className="tst-name">{item.name}</span>
          <span className="tst-meta">{item.date}</span>
        </span>
      </div>
    </a>
  );
}

export default function ReviewsSection({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  const hero =
    testimonials.find((item) => item.featured) ?? testimonials[0] ?? null;
  const rest = testimonials.filter((item) => item !== hero);

  if (!hero) return null;

  return (
    <section className="review" id="stories">
      <GradientNoise />
      <div className="container">
        <div className="page-vertical-padding">
          <div className="section-padding-large">
            <div className="review-content-wrapper">
              <div className="review-head section-top-block-gsap-animation">
                <div className="review-head-copy">
                  <div className="section-caption">
                    <div className="label-text-l2" data-cinema-reveal="caption">
                      Patient stories
                    </div>
                  </div>
                  <div className="review-title-block">
                    <h2>
                      <KineticText
                        text="Stories of trust, care, and life-changing returns to sport."
                        mode="cinema"
                      />
                    </h2>
                  </div>
                </div>
                <div
                  className="tst-score"
                  data-cinema-reveal="float"
                  style={{ "--reveal-delay": "160ms" } as CSSProperties}
                >
                  <div className="tst-score-line">
                    <span className="tst-score-num">{reviewRating.score}</span>
                    <span className="tst-score-den">/5</span>
                    <span className="tst-stars tst-score-stars">
                      <Stars count={5} className="icon-14px" />
                    </span>
                  </div>
                  <div className="tst-score-copy">
                    Based on {reviewRating.count} Google reviews
                  </div>
                </div>
              </div>

              <div className="review-content-block">
                <a
                  {...linkProps(hero)}
                  className="tst-feature"
                  data-cinema-reveal="curtain"
                >
                  <div className="tst-feature-media">
                    <Image
                      src="/images/gallery/sports-badminton-recovery.jpg"
                      alt="Patient playing badminton again after shoulder surgery"
                      fill
                      sizes="(max-width: 900px) 94vw, 420px"
                      className="tst-feature-img"
                    />
                    <span className="tst-feature-scrim" aria-hidden="true" />
                  </div>
                  <div className="tst-feature-body">
                    <span className="tst-quote-mark" aria-hidden="true">
                      “
                    </span>
                    <blockquote className="tst-feature-quote">
                      {hero.quote}
                    </blockquote>
                    <div className="tst-feature-foot">
                      <span className="tst-avatar" aria-hidden="true">
                        {initialsOf(hero.name)}
                      </span>
                      <span className="tst-who">
                        <span className="tst-name">{hero.name}</span>
                        <span className="tst-meta">
                          Google review{hero.date ? ` · ${hero.date}` : ""}
                        </span>
                      </span>
                      <span className="tst-go">
                        Read review <span aria-hidden="true">↗</span>
                      </span>
                    </div>
                  </div>
                </a>

                <div
                  className="tst-rail"
                  data-cinema-reveal="float"
                  style={{ "--reveal-delay": "120ms" } as CSSProperties}
                >
                  <div className="tst-rail-head">
                    <span className="tst-rail-label">More patient stories</span>
                    <span className="tst-rail-hint" aria-hidden="true">
                      Hover to pause
                    </span>
                  </div>
                  <div className="tst-marquee">
                    <div
                      className="tst-reel"
                      style={
                        {
                          animationDuration: `${Math.max(rest.length, 1) * 9}s`,
                        } as CSSProperties
                      }
                    >
                      <div className="tst-track">
                        {rest.map((item) => (
                          <ReviewCard item={item} key={`a-${item.name}`} />
                        ))}
                      </div>
                      <div className="tst-track" aria-hidden="true" inert>
                        {rest.map((item) => (
                          <ReviewCard item={item} key={`b-${item.name}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
