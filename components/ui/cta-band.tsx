"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { BookLink } from "@/components/ui/BookLink";

type ContactType = "website" | "phone" | "address";

const InfoIcon = ({ type }: { type: ContactType }) => {
  const icons = {
    website: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="2" x2="22" y1="12" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    phone: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
    address: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  };

  return <span className="cta-band-icon">{icons[type]}</span>;
};

export type CtaBandProps = {
  /** Small line under the clinic name. */
  slogan: string;
  title: ReactNode;
  subtitle: string;
  callToAction: {
    text: string;
    /** External or on-site destination. Ignored when `book` is set. */
    href?: string;
    /** Opens the appointment overlay instead of navigating. */
    book?: boolean;
  };
  backgroundImage: string;
  contactInfo: {
    website: string;
    phone: string;
    address: string;
  };
};

export function CtaBand({
  slogan,
  title,
  subtitle,
  callToAction,
  backgroundImage,
  contactInfo,
}: CtaBandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  /* One-shot entrance: the copy staggers up and the photo unveils from the
     right the first time the band enters the viewport. */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("is-in");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="cta-band" ref={sectionRef} aria-labelledby="cta-band-title">
      <div className="cta-band-inner">
        <div className="cta-band-copy">
          <div className="cta-band-lockup" data-cta-reveal style={{ "--i": 0 } as CSSProperties}>
            <span className="cta-band-mark" aria-hidden="true" />
            <span>Noida Orthopaedic Clinic</span>
          </div>
          <p className="cta-band-slogan" data-cta-reveal style={{ "--i": 1 } as CSSProperties}>
            {slogan}
          </p>

          <h2
            className="cta-band-title"
            id="cta-band-title"
            data-cta-reveal
            style={{ "--i": 2 } as CSSProperties}
          >
            {title}
          </h2>

          <p
            className="cta-band-subtitle"
            data-cta-reveal
            style={{ "--i": 3 } as CSSProperties}
          >
            {subtitle}
          </p>

          {callToAction.book ? (
            <BookLink
              className="cta-band-action"
              title="Book an appointment"
              data-cta-reveal
              style={{ "--i": 4 } as CSSProperties}
            >
              {callToAction.text}{" "}
              <span className="arrow" aria-hidden="true">
                ↗
              </span>
            </BookLink>
          ) : (
            <a
              className="cta-band-action"
              href={callToAction.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cta-reveal
              style={{ "--i": 4 } as CSSProperties}
            >
              {callToAction.text} <span className="arrow" aria-hidden="true">↗</span>
            </a>
          )}

          <div className="cta-band-contact" data-cta-reveal style={{ "--i": 5 } as CSSProperties}>
            <a
              className="cta-band-contact-item"
              href={`https://${contactInfo.website}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <InfoIcon type="website" />
              <span>{contactInfo.website}</span>
            </a>
            <a
              className="cta-band-contact-item"
              href={`tel:${contactInfo.phone.replace(/[^+\d]/g, "")}`}
            >
              <InfoIcon type="phone" />
              <span>{contactInfo.phone}</span>
            </a>
            <span className="cta-band-contact-item">
              <InfoIcon type="address" />
              <span>{contactInfo.address}</span>
            </span>
          </div>
        </div>

        <div className="cta-band-media">
          <Image
            src={backgroundImage}
            alt="A doctor explaining a knee X-ray during an orthopaedic consultation"
            fill
            sizes="(max-width: 991px) 92vw, 620px"
          />
        </div>
      </div>
    </section>
  );
}
