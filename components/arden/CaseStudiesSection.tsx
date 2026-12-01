"use client";

import { useState } from "react";
import Image from "next/image";
import { caseStudies } from "@/lib/content";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

export default function CaseStudiesSection() {
  const [index, setIndex] = useState(0);
  const count = caseStudies.length;

  const go = (next: number) => {
    setIndex(((next % count) + count) % count);
  };

  return (
    <section className="home-case-study" id="cases">
      <div className="container">
        <div className="case-study-content-block">
          <div className="page-vertical-padding">
            <div className="case-study-content-wrapper">
              <div className="case-study-top-block section-top-block-gsap-animation">
                <div className="case-study-caption">Case studies</div>
                <div className="case-study-title-block">
                  <h2>
                    Advancing orthopaedic care through complex cases and measured
                    outcomes.
                  </h2>
                </div>
              </div>
              <div className="case-study-slider-block">
                <div className="case-study-slider w-slider">
                  <div
                    className="case-study-slider-mask w-slider-mask"
                    style={{ transform: `translateX(calc(${index} * (-100% - 24px)))` }}
                  >
                    {caseStudies.map((study) => (
                      <div className="case-study-slide w-slide" key={study.title}>
                        <a
                          aria-label="visit case study page"
                          href="#journal"
                          className="case-study-slider-card w-inline-block"
                        >
                          <div className="case-study-slider-card-image-block">
                            <Image
                              src={study.image}
                              alt={study.title}
                              fill
                              sizes="(max-width: 767px) 92vw, 640px"
                              className="case-study-slider-card-image anim-parallax"
                            />
                          </div>
                          <div className="case-study-slider-card-content-block">
                            <div className="case-study-slider-card-date">
                              {study.date}
                            </div>
                            <div className="case-study-slider-card-title">
                              {study.title}
                            </div>
                          </div>
                        </a>
                      </div>
                    ))}
                  </div>
                  <div
                    className="case-study-arrow left-arrow w-slider-arrow-left"
                    onClick={() => go(index - 1)}
                    role="button"
                    aria-label="Previous case study"
                  >
                    <ArrowLeftIcon className="case-study-slider-arrow-icon" />
                  </div>
                  <div
                    className="case-study-arrow w-slider-arrow-right"
                    onClick={() => go(index + 1)}
                    role="button"
                    aria-label="Next case study"
                  >
                    <ArrowRightIcon className="case-study-slider-arrow-icon" />
                  </div>
                  <div className="case-study-slide-nav w-slider-nav w-round w-num">
                    {caseStudies.map((study, i) => (
                      <div
                        key={study.title}
                        className={`w-slider-dot${i === index ? " w-active" : ""}`}
                        onClick={() => go(i)}
                        role="button"
                        aria-label={`Go to case study ${i + 1}`}
                      >
                        {i + 1}
                      </div>
                    ))}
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
