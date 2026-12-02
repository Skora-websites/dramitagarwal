"use client";

import { useEffect } from "react";

/**
 * Scroll-motion layer.
 *
 * Nothing here hides content. No opacity, clip-path or visibility is touched on
 * entrance, so a section cannot flash or vanish as it enters the viewport —
 * whatever is in the document is on screen from the first paint.
 *
 * What is left is motion that only moves things that are already visible:
 *
 * - .anim-parallax  → slow scrubbed image drift inside an overflow-hidden frame
 * - [data-count]    → statistic counters, which only rewrite text
 *
 * Why the entrance reveals went: they were built from tween "from" states
 * (masked SplitText headings, staggered card grids, clip-path curtains, caption
 * fades). A "from" state can only be applied once the effect runs — after the
 * first paint — and only after ScrollTrigger has measured every trigger. Web
 * fonts swapping in, lazy images loading and the sticky card deck changing the
 * page height all move those measurements afterwards. A block that had already
 * been painted could then be pushed back to its hidden start state and revealed
 * a second time, which is the glitch: content appears in view, disappears, and
 * comes back.
 *
 * This used to be GSAP + ScrollTrigger — 51 KB gzipped, and a scroll handler of
 * its own — for two effects a single rAF and one IntersectionObserver do exactly
 * as well. GSAP's scrub maps `start: top bottom` → `end: bottom top` onto 0→1,
 * and the numbers below reproduce that curve, so nothing shifts on screen.
 */

/** Drift at the top of the frame's pass, as a percentage of the image height. */
const PARALLAX_FROM = -7;
/** Total drift across the pass. */
const PARALLAX_SPAN = 14;
/** Overscale, so the drift never exposes an edge inside its frame. */
const PARALLAX_SCALE = 1.16;
/** Counter run time, and GSAP's `power2.out` (cubic out) to match it. */
const COUNT_MS = 1800;
const cubicOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function RevealAnimations() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parallax = Array.from(
      document.querySelectorAll<HTMLElement>(".anim-parallax"),
    );
    const counters = Array.from(
      document.querySelectorAll<HTMLElement>("[data-count]"),
    );

    /* ---- Scrubbed image parallax (continuous by design, never hidden) ---- */
    let raf = 0;
    const paint = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const el of parallax) {
        const frame = el.parentElement ?? el;
        const r = frame.getBoundingClientRect();
        // Off screen: nothing to read, nothing to write.
        if (r.bottom < 0 || r.top > vh) continue;
        const raw = (vh - r.top) / (vh + r.height);
        const p = reduce ? 0.5 : raw < 0 ? 0 : raw > 1 ? 1 : raw;
        const y = PARALLAX_FROM + PARALLAX_SPAN * p;
        el.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0) scale(${PARALLAX_SCALE})`;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    if (parallax.length) {
      paint();
      if (!reduce) window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }

    /* ---- Statistic counters: text only, never visibility ---- */
    let io: IntersectionObserver | null = null;
    const runCount = (el: HTMLElement) => {
      const target = Number.parseFloat(el.dataset.count ?? "0");
      const suffix = el.dataset.suffix ?? "";
      if (!Number.isFinite(target)) return;

      // The markup already carries the real figure, so the final value shows if
      // the counter never runs.
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / COUNT_MS);
        el.textContent = `${Math.round(target * cubicOut(p))}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (counters.length) {
      if (reduce) {
        counters.forEach((el) => {
          const target = Number.parseFloat(el.dataset.count ?? "0");
          if (Number.isFinite(target)) {
            el.textContent = `${Math.round(target)}${el.dataset.suffix ?? ""}`;
          }
        });
      } else {
        // GSAP's trigger was `top 90%`; shortening the viewport by 10% puts the
        // observer's line in the same place without measuring anything.
        io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              io?.unobserve(entry.target);
              runCount(entry.target as HTMLElement);
            }
          },
          { rootMargin: "0px 0px -10% 0px" },
        );
        counters.forEach((el) => io?.observe(el));
      }
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      io?.disconnect();
    };
  }, []);

  return null;
}
