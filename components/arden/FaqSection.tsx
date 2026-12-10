"use client";

import { type CSSProperties, useId, useState } from "react";
import KineticText from "@/components/ui/kinetic-text";
import { clinic, faqs } from "@/lib/content";

function ChevronIcon() {
  return (
    <svg
      className="faq-row-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function FaqSection() {
  const [openItem, setOpenItem] = useState<number | null>(null);
  const baseId = useId();

  return (
    <section className="faq" id="faq">
      <div className="container">
        <div className="page-vertical-padding">
          <div className="section-padding-large">
            <div className="faq-layout">
              <div className="faq-head">
                <h2 className="faq-heading">
                  <KineticText text="FAQs" mode="cinema" />
                </h2>
                <p className="faq-subtitle">
                  <KineticText text="Your questions answered" mode="scrub" />
                </p>
                <p className="faq-contact" data-cinema-reveal="lift">
                  Can&apos;t find what you&apos;re looking for?{" "}
                  <a href={clinic.phoneHref}>Contact the clinic team</a>
                </p>
              </div>

              <div className="faq-list">
                {faqs.map((item, i) => {
                  const open = openItem === i;
                  const questionId = `${baseId}-question-${i}`;
                  const answerId = `${baseId}-answer-${i}`;

                  return (
                    <div
                      className={`faq-row${open ? " is-open" : ""}`}
                      key={item.q}
                      data-cinema-reveal="slide"
                      style={{ "--reveal-delay": `${i * 55}ms` } as CSSProperties}
                    >
                      <button
                        type="button"
                        className="faq-row-trigger"
                        id={questionId}
                        aria-expanded={open}
                        aria-controls={answerId}
                        onClick={() => setOpenItem(open ? null : i)}
                      >
                        <span>{item.q}</span>
                        <ChevronIcon />
                      </button>
                      <div
                        className="faq-row-panel"
                        id={answerId}
                        role="region"
                        aria-labelledby={questionId}
                      >
                        <div className="faq-row-panel-inner">
                          <p>{item.a}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
