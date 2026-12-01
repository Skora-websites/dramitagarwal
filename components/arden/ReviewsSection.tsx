import { reviewHero, reviewMarquee } from "@/lib/content";
import GradientNoise from "@/components/ui/gradient-noise";
import { Stars } from "./icons";

function ReviewerAvatar({
  initials,
  large,
}: {
  initials: string;
  large?: boolean;
}) {
  return (
    <div
      className={`reviewer-image avatar-initials${large ? " is-large" : ""}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

function MarqueeCard({ item }: { item: (typeof reviewMarquee)[number] }) {
  return (
    <div className={`review-card ${item.size}`}>
      <div className="review-card-rating-icon-block">
        <Stars count={5} className="icon-18px" />
      </div>
      <div className="review-card-text-block">
        {item.size === "large" ? (
          <div className="paragraph-p1">“{item.quote}”</div>
        ) : (
          <div>{item.quote}</div>
        )}
      </div>
      <div className="reviewer-details-block">
        <ReviewerAvatar initials={item.initials} />
        <div className="reviewer-info">
          <div className="reviewer-name">{item.name}</div>
          <div className="reviewer-designation">{item.tag}</div>
        </div>
      </div>
    </div>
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
                  <div className="label-text-l2">Patient stories</div>
                </div>
                <div className="review-title-block">
                  <h2>
                    Stories of trust, care, and life-changing orthopaedic
                    outcomes.
                  </h2>
                </div>
              </div>
              <div className="review-content-block">
                <div className="review-large-card">
                  <div className="review-large-card-content">
                    <div className="review-card-rating-icon-block">
                      <Stars count={5} className="icon-24px" />
                    </div>
                    <div className="review-card-text-block large-card">
                      <div className="heading-style-h6">“{reviewHero.quote}”</div>
                    </div>
                    <div className="reviewer-details-block">
                      <ReviewerAvatar initials={reviewHero.initials} large />
                      <div className="reviewer-info">
                        <div className="reviewer-name large-card">
                          {reviewHero.name}
                        </div>
                        <div className="reviewer-designation large-card">
                          {reviewHero.tag}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="review-large-card-rating-block">
                    <div className="review-large-card-rating">
                      <div className="heading-style-h1">{reviewHero.rating}</div>
                      <div className="review-rating-label">/5</div>
                    </div>
                    <div>Based on verified patient reviews.</div>
                  </div>
                </div>
                <div className="review-small-cards-marquee-block">
                  <div className="review-card-marquee">
                    <div className="review-card-inner">
                      {reviewMarquee.map((item) => (
                        <MarqueeCard item={item} key={`a-${item.name}`} />
                      ))}
                    </div>
                    <div className="review-card-inner" aria-hidden="true">
                      {reviewMarquee.map((item) => (
                        <MarqueeCard item={item} key={`b-${item.name}`} />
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
