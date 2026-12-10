"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const PARALLAX_FROM = -10;
const PARALLAX_SPAN = 20;
const PARALLAX_SCALE = 1.24;
const COUNT_MS = 1800;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const cubicOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Global cinematic scroll & reveal coordinator.
 *
 * Runs one passive scroll/resize rAF loop and one IntersectionObserver across
 * the active route:
 * - `.cinema-progress`      → top reading-progress hairline
 * - `[data-typo="scrub"]`   → scrubbed `--typo-p` (0 → 1) for word illumination
 * - `.hero`                 → multi-plane `--hero-p` scroll-out parallax
 * - `.anim-parallax`        → scrubbed image drift inside clipped frames
 * - `.about2-portrait`      → `--about-p` chip & frame counter-parallax
 * - `.gradient-noise`       → `--band-p` ambient spotlight drift
 * - `.service-card-wrapper` → `--deck-recede` sticky card-deck 3D recession
 * - `.review-large-card`    → `--card-p` inner depth drift
 * - `[data-cinema-reveal]`  → staggered curtain, 3D card, pill, float, zoom & letter-bloom entrances
 * - `[data-count]`          → numeric counter animation
 */
export default function ScrollReveal() {
  const pathname = usePathname();
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const revealEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const cinemaEls = Array.from(
      document.querySelectorAll<HTMLElement>("[data-cinema-reveal]"),
    );
    const typoEls = Array.from(
      document.querySelectorAll<HTMLElement>('[data-typo="scrub"]'),
    );
    const parallaxEls = Array.from(
      document.querySelectorAll<HTMLElement>(".anim-parallax"),
    );
    const counters = Array.from(
      document.querySelectorAll<HTMLElement>("[data-count]"),
    );
    const heroEl = document.querySelector<HTMLElement>(".hero");
    const aboutPortrait = document.querySelector<HTMLElement>(".about2-portrait");
    const noiseBands = Array.from(
      document.querySelectorAll<HTMLElement>(".gradient-noise"),
    );
    const serviceWrappers = Array.from(
      document.querySelectorAll<HTMLElement>(".service-card-wrapper"),
    );
    const reviewLargeCard = document.querySelector<HTMLElement>(".review-large-card");

    if (reduce) {
      revealEls.forEach((el) => el.classList.add("is-in"));
      cinemaEls.forEach((el) => el.classList.add("is-in"));
      typoEls.forEach((el) => el.style.setProperty("--typo-p", "1"));
      counters.forEach((el) => {
        const target = Number.parseFloat(el.dataset.count ?? "0");
        if (Number.isFinite(target)) {
          el.textContent = `${Math.round(target)}${el.dataset.suffix ?? ""}`;
        }
      });
      return;
    }

    const revealQueue: HTMLElement[] = [];
    let revealRaf = 0;
    const scheduleReveal = (el: HTMLElement) => {
      if (el.classList.contains("is-in")) return;
      revealQueue.push(el);
      if (revealRaf) return;
      // Double-rAF guarantees layout/paint settles (including after
      // `content-visibility: auto` un-skips) before flipping `.is-in`.
      revealRaf = requestAnimationFrame(() => {
        revealRaf = requestAnimationFrame(() => {
          revealRaf = 0;
          const batch = revealQueue.splice(0, revealQueue.length);
          for (const node of batch) {
            node.classList.add("is-in");
          }
        });
      });
    };

    const armedSet = new Set<HTMLElement>();
    for (const el of cinemaEls) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) {
        el.classList.add("is-in");
      } else {
        el.classList.add("is-armed");
        armedSet.add(el);
      }
    }

    /* ---- Single coalesced rAF scroll paint ---- */
    let raf = 0;
    const lastTypo = new WeakMap<HTMLElement, number>();
    let lastHeroP = -1;
    let lastAboutP = -1;
    let lastReviewP = -1;
    let lastDocP = -1;
    const lastBand = new WeakMap<HTMLElement, number>();
    const lastDeck = new WeakMap<HTMLElement, number>();

    const paint = () => {
      raf = 0;
      const vh = window.innerHeight || 900;
      const scrollY = window.scrollY;
      const docH = document.documentElement.scrollHeight;

      // 1. Top reading progress hairline
      if (progressRef.current) {
        const maxScroll = Math.max(1, docH - vh);
        const docP = clamp01(scrollY / maxScroll);
        if (Math.abs(docP - lastDocP) > 0.001) {
          lastDocP = docP;
          progressRef.current.style.transform = `scaleX(${docP.toFixed(4)})`;
        }
      }

      // 2. Hero multi-plane parallax as user scrolls down from top
      if (heroEl) {
        const heroH = Math.max(1, heroEl.offsetHeight);
        const heroP = clamp01(scrollY / heroH);
        if (Math.abs(heroP - lastHeroP) > 0.001) {
          lastHeroP = heroP;
          heroEl.style.setProperty("--hero-p", heroP.toFixed(4));
        }
      }

      // 3. Scroll-scrubbed prose/subtitle word illumination
      const enterLine = vh * 0.92;
      const settleLine = vh * 0.4;
      const span = Math.max(1, enterLine - settleLine);
      for (const el of typoEls) {
        const rect = el.getBoundingClientRect();
        if (rect.top > vh + 120) {
          if (lastTypo.get(el) !== 0) {
            lastTypo.set(el, 0);
            el.style.setProperty("--typo-p", "0");
          }
          continue;
        }
        if (rect.bottom < -120) {
          if (lastTypo.get(el) !== 1) {
            lastTypo.set(el, 1);
            el.style.setProperty("--typo-p", "1");
          }
          continue;
        }
        const p = clamp01((enterLine - rect.top) / span);
        const prev = lastTypo.get(el) ?? -1;
        if (Math.abs(p - prev) > 0.003) {
          lastTypo.set(el, p);
          el.style.setProperty("--typo-p", p.toFixed(4));
        }
      }

      // 4. Scrubbed image parallax inside clipped frames
      for (const el of parallaxEls) {
        const frame = el.parentElement ?? el;
        const r = frame.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) continue;
        const p = clamp01((vh - r.top) / (vh + r.height));
        const y = PARALLAX_FROM + PARALLAX_SPAN * p;
        el.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0) scale(${PARALLAX_SCALE})`;
      }

      // 5. About portrait stereoscopic chip/frame drift
      if (aboutPortrait) {
        const r = aboutPortrait.getBoundingClientRect();
        if (r.bottom >= -40 && r.top <= vh + 40) {
          const p = clamp01((vh - r.top) / (vh + r.height));
          if (Math.abs(p - lastAboutP) > 0.002) {
            lastAboutP = p;
            aboutPortrait.style.setProperty("--about-p", p.toFixed(4));
          }
        }
      }

      // 6. Ambient spotlight drift inside dark bands
      for (const band of noiseBands) {
        const parent = band.parentElement ?? band;
        const r = parent.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40) continue;
        const p = clamp01((vh - r.top) / (vh + r.height));
        const prev = lastBand.get(band) ?? -1;
        if (Math.abs(p - prev) > 0.002) {
          lastBand.set(band, p);
          band.style.setProperty("--band-p", p.toFixed(4));
        }
      }

      // 7. Sticky service card deck 3D recession
      if (serviceWrappers.length > 1) {
        for (let i = 0; i < serviceWrappers.length - 1; i++) {
          const current = serviceWrappers[i];
          const next = serviceWrappers[i + 1];
          const cardRect = current.getBoundingClientRect();
          if (cardRect.bottom < -40 || cardRect.top > vh + 40) continue;
          const nextRect = next.getBoundingClientRect();
          const overlapStart = cardRect.top + cardRect.height * 0.82;
          const overlapEnd = cardRect.top + 8;
          const recede = clamp01(
            (overlapStart - nextRect.top) / Math.max(1, overlapStart - overlapEnd),
          );
          const prev = lastDeck.get(current) ?? -1;
          if (Math.abs(recede - prev) > 0.003) {
            lastDeck.set(current, recede);
            current.style.setProperty("--deck-recede", recede.toFixed(4));
          }
        }
      }

      // 8. Featured review card depth drift
      if (reviewLargeCard) {
        const r = reviewLargeCard.getBoundingClientRect();
        if (r.bottom >= -40 && r.top <= vh + 40) {
          const p = clamp01((vh - r.top) / (vh + r.height));
          if (Math.abs(p - lastReviewP) > 0.002) {
            lastReviewP = p;
            reviewLargeCard.style.setProperty("--card-p", p.toFixed(4));
          }
        }
      }

      // 9. Trigger armed cinema reveals using layout bounding rects so
      // `clip-path: inset(0 100% 0 0)` / `wipe-up` elements never get skipped
      // by IntersectionObserver clipping their visible area to 0px.
      if (armedSet.size > 0) {
        const atBottom = scrollY + vh >= docH - 80;
        const triggerY = atBottom ? vh : vh * 0.88;
        for (const el of armedSet) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerY) {
            armedSet.delete(el);
            scheduleReveal(el);
          }
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    /* ---- One-shot IntersectionObserver for [data-reveal] & counters ---- */
    const runCount = (el: HTMLElement) => {
      const target = Number.parseFloat(el.dataset.count ?? "0");
      const suffix = el.dataset.suffix ?? "";
      if (!Number.isFinite(target)) return;

      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / COUNT_MS);
        el.textContent = `${Math.round(target * cubicOut(p))}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target as HTMLElement;
          observer.unobserve(target);

          if (target.hasAttribute("data-count")) {
            runCount(target);
          } else {
            target.classList.add("is-in");
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -16% 0px" },
    );

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    revealEls.forEach((el) => observer.observe(el));
    counters.forEach((el) => observer.observe(el));

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (revealRaf) cancelAnimationFrame(revealRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  return <div className="cinema-progress" aria-hidden="true" ref={progressRef} />;
}
