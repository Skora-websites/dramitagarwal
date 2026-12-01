"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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
 */
export default function RevealAnimations() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      /* ---- Scrubbed image parallax (continuous by design, never hidden) ---- */
      gsap.utils.toArray<HTMLElement>(".anim-parallax").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -7, scale: 1.16 },
          {
            yPercent: 7,
            scale: 1.16,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      /* ---- Statistic counters: text only, never visibility ---- */
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number.parseFloat(el.dataset.count ?? "0");
        const suffix = el.dataset.suffix ?? "";
        if (!Number.isFinite(target)) return;

        // The markup already carries the real figure, so the final value shows
        // if the counter never runs.
        const state = { val: 0 };
        gsap.to(state, {
          val: target,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(state.val)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = `${Math.round(target)}${suffix}`;
          },
        });
      });
    });

    return () => ctx.revert();
  }, []);

  return null;
}
