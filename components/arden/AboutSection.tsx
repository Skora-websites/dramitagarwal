import type { CSSProperties } from "react";
import Image from "next/image";
import KineticText from "@/components/ui/kinetic-text";
import {
  aboutLead,
  aboutMainCard,
  aboutPoints,
  aboutStats,
} from "@/lib/content";

export default function AboutSection() {
  return (
    <section className="about2" id="about">
      <div className="about2-shell">
        <div className="about2-top section-top-block-gsap-animation">
          <div className="section-caption">
            <div className="label-text-l2" data-cinema-reveal="caption">
              About the doctor
            </div>
          </div>
          <div className="about2-headline-block">
            <h2>
              <KineticText
                text="Care that begins with listening — and ends with motion you can trust."
                mode="cinema"
              />
            </h2>
          </div>
        </div>

        <div className="about2-grid">
          {/* Portrait column */}
          <div className="about2-portrait-col">
            <div className="about2-portrait anim-clip">
              <div className="about2-portrait-frame" data-cinema-reveal="curtain">
                <Image
                  src="/images/dr-amit-about.jpg"
                  alt="Dr. Amit Aggrawal, sports injury orthopaedic surgeon"
                  width={800}
                  height={1000}
                  sizes="(max-width: 767px) 90vw, 45vw"
                  className="about2-portrait-img anim-parallax"
                />
              </div>
              <div className="about2-portrait-chip">
                <div
                  className="about2-portrait-chip-inner"
                  data-cinema-reveal="chip-pop"
                  style={{ "--reveal-delay": "180ms" } as CSSProperties}
                >
                  <div className="about2-chip-label">
                    {aboutMainCard.associatedLabel}
                  </div>
                  <div className="about2-chip-name">
                    {aboutMainCard.associatedName}
                  </div>
                </div>
              </div>
            </div>
            <div className="about2-portrait-sign" data-cinema-reveal="lift">
              <strong>Dr. Amit Aggrawal</strong>
              <span>M.B.B.S, M.S (Orthopaedics) · Gold Medalist</span>
            </div>
          </div>

          {/* Body column */}
          <div className="about2-body">
            <p className="about2-lead">
              <KineticText text={aboutLead} mode="scrub" />
            </p>

            <ul className="about2-points anim-stagger">
              {aboutPoints.map((point, i) => (
                <li
                  className="about2-point"
                  key={point.title}
                  data-cinema-reveal="slide"
                  style={{ "--reveal-delay": `${i * 90}ms` } as CSSProperties}
                >
                  <span className="about2-point-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="about2-point-body">
                    <div className="about2-point-title">{point.title}</div>
                    <div className="about2-point-text">{point.text}</div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="about2-stats anim-stagger">
              {aboutStats.map((stat, i) => {
                const match = stat.value.match(/^([\d.]+)(.*)$/);
                const count = match ? match[1] : stat.value;
                const suffix = match ? match[2] : "";
                return (
                  <div
                    className="about2-stat"
                    key={stat.value}
                    data-cinema-reveal="card-3d"
                    style={{ "--reveal-delay": `${i * 110}ms` } as CSSProperties}
                  >
                    <strong data-count={count} data-suffix={suffix}>
                      {stat.value}
                    </strong>
                    <span>{stat.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
