"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import KineticGrid from "@/components/ui/kinetic-grid";
import AppointmentModal from "@/components/AppointmentModal";
import HalftoneHeroText from "@/components/ui/halftone-hero-text";

const HEADLINE_TEXT = "Meet Dr. Amit Aggrawal";

export default function Hero() {
  const [modalOpen, setModalOpen] = useState(false);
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
                stackBelow={720}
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
                src="/images/dr-amit-real-cutout.png"
                alt="Dr. Amit Aggrawal, Senior Orthopaedic Surgeon"
                width={896}
                height={1200}
                priority
                className="hero-doctor-img"
              />
            </div>
          </div>

          {/* Bottom bar: CTA on the left, Stat counters on the right */}
          <div className="hero-bottom-bar">
            <div className="hero-bottom-left">
              <button
                type="button"
                className="btn btn--primary hero-book-btn"
                onClick={() => setModalOpen(true)}
              >
                Book Appointment <span className="arrow">→</span>
              </button>
              <div className="hero-corner-note" aria-hidden="true">
                <strong>Noida Orthopaedic Clinic</strong>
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

      {/* WhatsApp Pre-filled Appointment Modal */}
      <AppointmentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
