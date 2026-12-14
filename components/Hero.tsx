"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import KineticGrid from "@/components/ui/kinetic-grid";
import HalftoneHeroText from "@/components/ui/halftone-hero-text";
import { openAppointment } from "@/lib/appointment";

const HEADLINE_TEXT = "Meet Dr. Amit Aggrawal";

export default function Hero() {
  // Canvas font strings can't use CSS variables, so resolve the next/font
  // Archivo Black family name once the stylesheet is live.
  const [fontFamily, setFontFamily] = useState(
    '"Helvetica Neue", Helvetica, Arial, sans-serif',
  );

  useEffect(() => {
    const v = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-archivo")
      .trim();
    if (v) {
      setFontFamily(`${v}, "Archivo Black", "Helvetica Neue", Arial, sans-serif`);
    }
  }, []);

  return (
    <>
      <section className="hero" id="top" aria-labelledby="hero-heading">
        {/* Interactive animated kinetic grid matching site theme */}
        <KineticGrid className="kinetic-grid-container" />

        {/* Subtle ambient texture & atmospheric gradient */}
        <div className="hero-texture" aria-hidden="true" />
        <div className="hero-canvas" aria-hidden="true" />
        <div className="hero-veil" aria-hidden="true" />

        <div className="hero-wrap">
          {/* Halftone headline: the name printed as a field of dots that part
              around the cursor. The real <h1> stays visually hidden for a11y. */}
          <div className="hero-headline-container">
            <h1 className="visually-hidden" id="hero-heading">
              {HEADLINE_TEXT}
            </h1>
            <div className="hero-particle-stage" aria-hidden="true">
              <HalftoneHeroText
                text={HEADLINE_TEXT}
                stackLines={["Meet", "Dr. Amit", "Aggrawal"]}
                stackBelow={1025}
                fontFamily={fontFamily}
                ink="#0c1f33"
                warm="#f2a65a"
                dotGap={4}
                radius={80}
                className="hero-particle-canvas"
              />
            </div>
          </div>

          {/* Outside the headline block on purpose: the headline sits behind
              the cut-out, but the credential line has to read on top of it. */}
          <span className="hero-credential-sub">
            MBBS, MS (Orthopaedics)
          </span>

          {/* Transparent doctor cutout with full shoulders rising from bottom */}
          <div className="hero-doctor-stage">
            <div className="hero-doctor-frame">
              <Image
                src="/images/dr-amit-hero-cutout.webp"
                alt="Dr. Amit Aggrawal, sports injury orthopaedic surgeon"
                width={1024}
                height={1234}
                priority
                className="hero-doctor-img"
                sizes="(max-width: 767px) 90vw, 40vw"
              />
            </div>
          </div>

          {/* Bottom bar: CTA on the left, Stat counters on the right */}
          <div className="hero-bottom-bar">
            <div className="hero-bottom-left">
              <button
                type="button"
                className="btn btn--primary hero-book-btn"
                onClick={() => openAppointment()}
              >
                Book Appointment <span className="arrow">→</span>
              </button>
              <div className="hero-corner-note" aria-hidden="true">
                <strong>Sports Wala Doctor</strong>
                <span>Sector 26, Noida · Mon–Sat, 9 am – 10 pm</span>
              </div>
            </div>

            <div className="hero-bottom-stats">
              <div className="hero-stat-item">
                <strong>10k+</strong>
                <span>Satisfied Patients</span>
              </div>
              <div className="hero-stat-item">
                <strong>18+</strong>
                <span>Years of Experience</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
