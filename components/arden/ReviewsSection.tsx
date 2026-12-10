import type { CSSProperties } from "react";
import KineticText from "@/components/ui/kinetic-text";
import {
  reviewHero,
  reviewMarquee,
  reviewRating,
  type ClinicReview,
} from "@/lib/content";
import GradientNoise from "@/components/ui/gradient-noise";
import { Stars } from "./icons";

/** "Moni Rithik" → "MR". Two letters read better than one at this size. */
function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function ReviewerAvatar({
  name,
  large,
}: {
  name: string;
  large?: boolean;
}) {
  return (
    <div
      className={`reviewer-image avatar-initials${large ? " is-large" : ""}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </div>
  );
}

/** Every card is a link to that review on Google, where the full text lives. */
const linkProps = (review: ClinicReview) => ({
  href: review.href,
  target: "_blank",
  rel: "noopener noreferrer",
  title: "Read the full review on Google",
  "aria-label": `Read ${review.name}'s review on Google (opens in a new tab)`,
});

function MarqueeCard({
  item,
  size,
}: {
  item: ClinicReview;
  size: "small" | "large";
}) {
  return (
    <a {...linkProps(item)} className={`review-card review-card-link ${size}`}>
      <div className="review-card-rating-icon-block">
        <Stars count={5} className="icon-18px" />
      </div>
      <div className="review-card-text-block">{item.quote}</div>
      <div className="reviewer-details-block">
        <ReviewerAvatar name={item.name} />
        <div className="reviewer-info">
          <div className="reviewer-name">{item.name}</div>
        </div>
      </div>
    </a>
  );
}

export default function ReviewsSection() {
  return (
    <section className="review" id="stories">
      <GradientNoise />
      <div className="container">
        <div className="page-vertical-padding">
          <div className="section-padding-large">
            <div className="review-content-wrapper">
              <div className="review-top-block section-top-block-gsap-animation">
                <div className="section-caption">
                  <div className="label-text-l2" data-cinema-reveal="caption">
                    Patient stories
                  </div>
                </div>
                <div className="review-title-block">
                  <h2>
                    <KineticText
                      text="Stories of trust, care, and life-changing orthopaedic outcomes."
                      mode="cinema"
                    />
                  </h2>
                </div>
              </div>
              <div className="review-content-block">
                <a
                  {...linkProps(reviewHero)}
                  className="review-large-card review-card-link"
                  data-cinema-reveal="curtain"
                >
                  <div className="review-large-card-content">
                    <div
                      className="review-card-rating-icon-block"
                      data-cinema-reveal="float"
                      style={{ "--reveal-delay": "120ms" } as CSSProperties}
                    >
                      <Stars count={5} className="icon-24px" />
                    </div>
                    <div
                      className="review-card-text-block large-card"
                      data-cinema-reveal="float"
                      style={{ "--reveal-delay": "180ms" } as CSSProperties}
                    >
                      <div className="heading-style-h6">“{reviewHero.quote}”</div>
                    </div>
                    <div
                      className="reviewer-details-block"
                      data-cinema-reveal="float"
                      style={{ "--reveal-delay": "240ms" } as CSSProperties}
                    >
                      <ReviewerAvatar name={reviewHero.name} large />
                      <div className="reviewer-info">
                        <div className="reviewer-name large-card">
                          {reviewHero.name}
                        </div>
                        <div className="reviewer-designation large-card">
                          Google review · {reviewHero.date}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="review-large-card-rating-block">
                    <div
                      className="review-large-card-rating"
                      data-cinema-reveal="slide-right"
                      style={{ "--reveal-delay": "160ms" } as CSSProperties}
                    >
                      <div className="heading-style-h1">{reviewRating.score}</div>
                      <div className="review-rating-label">/5</div>
                    </div>
                    <div
                      data-cinema-reveal="slide-right"
                      style={{ "--reveal-delay": "220ms" } as CSSProperties}
                    >
                      Based on {reviewRating.count} Google reviews.
                      <span className="review-large-card-link-hint">
                        Read this review <span aria-hidden="true">↗</span>
                      </span>
                    </div>
                  </div>
                </a>
                <div
                  className="review-small-cards-marquee-block"
                  data-cinema-reveal="float"
                  style={{ "--reveal-delay": "120ms" } as CSSProperties}
                >
                  <div className="review-card-marquee">
                    <div
                      className="review-card-inner"
                      style={{ animationDuration: `${reviewMarquee.length * 9}s` }}
                    >
                      {reviewMarquee.map((item, index) => (
                        <MarqueeCard
                          item={item}
                          size={index % 3 === 0 ? "large" : "small"}
                          key={`a-${item.name}`}
                        />
                      ))}
                    </div>
                    <div
                      className="review-card-inner"
                      aria-hidden="true"
                      style={{ animationDuration: `${reviewMarquee.length * 9}s` }}
                    >
                      {reviewMarquee.map((item, index) => (
                        <MarqueeCard
                          item={item}
                          size={index % 3 === 0 ? "large" : "small"}
                          key={`b-${item.name}`}
                        />
                      ))}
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
