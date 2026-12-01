"use client";

import { useState } from "react";
import Image from "next/image";
import { galleryItems } from "@/lib/content";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

/**
 * Squeeze carousel: one active landscape slide holds most of the track, the
 * following slides sit to its right as narrowing strips, and every slide keeps
 * a single row. Moving through the gallery only changes each slide's width, so
 * the track never reorders and the squeeze is one continuous transition.
 */
export default function GallerySection() {
  const [active, setActive] = useState(0);
  const count = galleryItems.length;

  const go = (direction: number) =>
    setActive((current) => (current + direction + count) % count);

  return (
    <section
      className="gallery-section"
      id="gallery"
      aria-label="Clinic gallery"
    >
      <div className="container">
        <div className="page-vertical-padding">
          <div className="gallery-head">
            <div className="gallery-head-copy">
              <div className="gallery-label">Gallery</div>
              <h2 className="gallery-heading">Inside the clinic</h2>
            </div>

            <div className="gallery-bar">
              <button
                type="button"
                className="gallery-arrow"
                onClick={() => go(-1)}
                aria-label="Previous image"
              >
                <ArrowLeftIcon className="gallery-arrow-icon" />
              </button>
              <button
                type="button"
                className="gallery-arrow"
                onClick={() => go(1)}
                aria-label="Next image"
              >
                <ArrowRightIcon className="gallery-arrow-icon" />
              </button>
            </div>
          </div>

          <div className="gallery-track">
            {galleryItems.map((item, i) => {
              const distance = i - active;
              const isActive = distance === 0;
              const isHidden = distance < 0;
              const tier = Math.min(Math.max(distance, 0), 6);

              return (
                <button
                  type="button"
                  key={item.image}
                  className={`gallery-slide is-d${tier}${isHidden ? " is-hidden" : ""}`}
                  onClick={() => setActive(i)}
                  tabIndex={isHidden ? -1 : 0}
                  aria-hidden={isHidden || undefined}
                  aria-label={item.caption}
                  aria-current={isActive ? "true" : undefined}
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes={
                      isActive
                        ? "(max-width: 991px) 78vw, 62vw"
                        : "(max-width: 991px) 18vw, 15vw"
                    }
                    className="gallery-image"
                  />
                  <span className="gallery-caption">{item.caption}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
