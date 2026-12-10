"use client";

import { useEffect, useRef, useState } from "react";
import KineticText from "@/components/ui/kinetic-text";
import { carePathway } from "@/lib/content";

/**
 * Care pathway — a horizontal scroll timeline.
 *
 * The section is one viewport tall plus the distance the track has to travel.
 * Its inner frame is sticky, so the page scroll is spent sliding the cards
 * sideways instead of scrolling past them; the rail above the cards fills as
 * the track moves and each node lights up once its card has been reached.
 *
 * Distance is measured from the rendered track, not guessed, so it ends flush
 * with the last card at every width. Under reduced motion the whole thing
 * degrades to a normal horizontally scrollable row with no sticky frame.
 */
export default function CarePathway() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const stepsRef = useRef<Array<HTMLDivElement | null>>([]);
  const [travel, setTravel] = useState(0);

  const total = carePathway.length;

  /* How far the track must slide: its width minus the visible window. */
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const next = Math.max(0, Math.round(track.scrollWidth - viewport.clientWidth));
      setTravel(next);
    };

    measure();
    /* Re-measure once layout and the web fonts have settled: a first pass on
       mount can run before the card widths are known. */
    const frame = requestAnimationFrame(measure);
    const timer = window.setTimeout(measure, 250);
    document.fonts?.ready.then(measure).catch(() => {});

    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(track);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.style.transform = "none";
      return;
    }

    if (travel <= 0) return;

    let x = 0;
    let lastIndex = -1;
    let lastProgress = -1;

    const paint = () => {
      const progress = Math.min(1, Math.max(0, -x / travel));
      if (Math.abs(progress - lastProgress) > 0.001) {
        lastProgress = progress;
        section.style.setProperty("--p", progress.toFixed(4));

        const activeFloat = progress * (total - 1);
        stepsRef.current.forEach((stepEl, i) => {
          if (!stepEl) return;
          const focus = Math.max(0, 1 - Math.abs(i - activeFloat) * 0.72);
          stepEl.style.setProperty("--step-focus", focus.toFixed(3));
        });
      }

      const index = Math.min(total - 1, Math.round(progress * (total - 1)));
      if (index === lastIndex) return;
      lastIndex = index;

      if (counterRef.current) {
        counterRef.current.textContent = String(index + 1).padStart(2, "0");
      }
      stepsRef.current.forEach((stepEl, i) => {
        stepEl?.classList.toggle("is-past", i <= index);
        stepEl?.classList.toggle("is-active", i === index);
      });
    };

    /* Travel is spent only while the sticky frame is pinned: the section top
       reaches the viewport top exactly when the slide starts, and the track has
       moved its full width by the time it reaches `travel` further up. Mapped
       1:1 to scroll so a frame never lags behind the page. */
    const update = () => {
      /* Self-heal the runway: card widths are viewport-relative, so a resize
         can change how far the track has to travel after it was measured. */
      const viewport = viewportRef.current;
      if (viewport) {
        const needed = Math.max(
          0,
          Math.round(track.scrollWidth - viewport.clientWidth),
        );
        if (needed !== travel) {
          setTravel(needed);
          return;
        }
      }

      const distance = Math.min(
        travel,
        Math.max(0, -section.getBoundingClientRect().top),
      );
      x = -distance;
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      paint();
    };

    update();

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      track.style.transform = "";
      section.style.removeProperty("--p");
    };
  }, [travel, total]);

  return (
    <section
      className="pathway"
      id="pathway"
      ref={sectionRef}
      aria-labelledby="pathway-title"
      style={{ ["--travel" as string]: `${travel}px` }}
    >
      <div className="pathway-sticky">
        <div className="pathway-inner">
          <div className="pathway-head">
            <div>
              <div className="pathway-label" data-cinema-reveal="caption">
                Care pathway
              </div>
              <h2 className="pathway-title" id="pathway-title">
                <KineticText
                  text="What to expect, from the first visit to recovery."
                  mode="cinema"
                />
              </h2>
            </div>
            <div className="pathway-count" aria-hidden="true" data-cinema-reveal="float">
              <span ref={counterRef}>01</span> / {String(total).padStart(2, "0")}
            </div>
          </div>

          <div
            className="pathway-viewport"
            ref={viewportRef}
            data-cinema-reveal="float"
          >
            <div className="pathway-rail" aria-hidden="true">
              <span className="pathway-rail-fill" />
            </div>

            <div className="pathway-track" ref={trackRef}>
              {carePathway.map((step, i) => (
                <div
                  className={`pathway-step${i === 0 ? " is-past is-active" : ""}`}
                  key={step.title}
                  ref={(node) => {
                    stepsRef.current[i] = node;
                  }}
                >
                  <span className="pathway-node" aria-hidden="true" />
                  <div className="pathway-card">
                    <div className="pathway-step-number">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <h3 className="pathway-step-title">{step.title}</h3>
                    <p className="pathway-step-text">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
