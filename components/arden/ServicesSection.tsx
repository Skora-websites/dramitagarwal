import Image from "next/image";
import {
  serviceReviews,
  specialties,
  type Specialty,
} from "@/lib/content";
import GradientNoise from "@/components/ui/gradient-noise";
import { BookLink } from "@/components/ui/BookLink";
import { Stars } from "./icons";

function ServiceCard({ service, index }: { service: Specialty; index: number }) {
  const review = serviceReviews[service.title];
  const initials = review
    ? review.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("")
    : "PA";

  return (
    <div className="service-card">
      <div className="service-card-left-block">
        <div className="service-card-image-block">
          <Image
            src={service.image}
            alt={service.title}
            fill
            sizes="(max-width: 991px) 92vw, 560px"
            className="service-card-image anim-parallax"
          />
        </div>
        {review ? (
          <a
            href={review.href}
            target="_blank"
            rel="noopener noreferrer"
            className="service-review-card review-card-link"
            title="Read the full review on Google"
            aria-label={`Read ${review.name}'s review on Google (opens in a new tab)`}
          >
            <div className="service-rating-block">
              <Stars count={5} className="icon-24px" />
            </div>
            <div className="service-review-text-block">
              <div>“{review.quote}”</div>
            </div>
            <div className="service-reviewer-info">
              <div className="service-reviewer-image avatar-initials">
                {initials}
              </div>
              <div className="service-reviewer-details">
                <div className="service-reviewer-name">{review.name}</div>
              </div>
            </div>
          </a>
        ) : null}
      </div>
      <div className="service-card-right-block">
        <div className="service-card-content-block">
          <div className="service-card-number-block">
            <div className="heading-style-h5">{service.n}</div>
            <div className="service-card-number-dot-wrapper">
              {Array.from({ length: 5 }).map((_, dot) => (
                <div
                  key={dot}
                  className={`service-card-number-dot${dot === index ? " brand-color" : ""}`}
                />
              ))}
            </div>
          </div>
          <div className="service-card-conten-wrapper">
            <div className="service-card-details-block">
              <div className="service-card-title">
                <h3 className="heading-style-h4">{service.title}</h3>
              </div>
              <div className="service-card-description">
                <div>{service.blurb}</div>
              </div>
            </div>
            <div className="service-card-offer-list">
              <div className="service-card-offer-item w-richtext">
                <h4 className="heading-style-h6">Care Included</h4>
                <ul role="list">
                  {service.care.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="service-card-cta-block">
          <BookLink className="button-secondary w-inline-block" title={`Book a consultation for ${service.title}`}>
            <div className="button-secondary-text-wrapper">
              <div className="button-secondary-text">Book Appointment</div>
              <div className="button-secondary-text hover-text">Book Appointment</div>
            </div>
          </BookLink>
        </div>
      </div>
    </div>
  );
}

export default function ServicesSection() {
  return (
    <section className="home-service" id="specialties">
      <GradientNoise />
      <div className="container">
        <div className="page-vertical-padding">
          <div className="home-service-content-wrapper">
            <div className="home-service-top-block section-top-block-gsap-animation">
              <div className="home-service-title-block">
                <div className="section-caption">
                  <div className="label-text-l2">Specialized field</div>
                </div>
                <div className="home-service-title">
                  <h2>
                    Comprehensive care across a wide range of orthopaedic
                    conditions.
                  </h2>
                </div>
              </div>
            </div>
            <div className="service-cards-block">
              {specialties.slice(0, 5).map((service, index) => (
                <div className="service-card-wrapper" key={service.title}>
                  <ServiceCard service={service} index={index} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
