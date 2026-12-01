"use client";

import { useEffect, useRef } from "react";

/**
 * Gradient + grain backdrop for a section.
 *
 * Ported from the shadcn "noise effect" snippet, adapted to this codebase
 * (plain CSS, no Tailwind):
 *
 * 1. Scoped to its section instead of `fixed inset-0`, so a section owns its
 *    own backdrop rather than one page-wide layer.
 * 2. The grain is a repeating 128px tile rather than one canvas stretched over
 *    the whole section. A stretched buffer turns into vertical streaks on a
 *    tall section (the card deck is ~4400px on a phone) because one buffer
 *    pixel covers several CSS pixels vertically.
 * 3. Cost: the snippet regenerated a 1024x1024 ImageData every 2nd frame, per
 *    section. This paints a 128x128 tile at ~10fps and only while on screen.
 * 4. Honours `prefers-reduced-motion`: one static tile, no loop.
 */

const TILE = 128;

type NoiseProps = {
  /** Per-pixel alpha, 0–255. */
  alpha?: number;
  /** Repaint every Nth animation frame. */
  everyNthFrame?: number;
};

export function Noise({ alpha = 18, everyNthFrame = 6 }: NoiseProps) {
  const tileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const tile = tileRef.current;
    if (!tile) return;

    const buffer = document.createElement("canvas");
    buffer.width = TILE;
    buffer.height = TILE;
    const ctx = buffer.getContext("2d", { alpha: true });
    if (!ctx) return;

    const image = ctx.createImageData(TILE, TILE);
    const data = image.data;

    const draw = () => {
      for (let i = 0; i < data.length; i += 4) {
        const value = (Math.random() * 255) | 0;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = alpha;
      }
      ctx.putImageData(image, 0, 0);
      tile.style.backgroundImage = `url(${buffer.toDataURL("image/png")})`;
    };

    draw();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let animationId = 0;
    let onScreen = true;

    const loop = () => {
      if (onScreen && frame % everyNthFrame === 0) draw();
      frame += 1;
      animationId = window.requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { rootMargin: "200px" },
    );
    observer.observe(tile);

    animationId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(animationId);
      observer.disconnect();
    };
  }, [alpha, everyNthFrame]);

  return <div ref={tileRef} className="gradient-noise-canvas" aria-hidden />;
}

export default function GradientNoise() {
  return (
    <div className="gradient-noise" aria-hidden>
      <div className="gradient-noise-spot gradient-noise-spot-warm" />
      <div className="gradient-noise-spot gradient-noise-spot-cool" />
      <div className="gradient-noise-dots" />
      <Noise />
      <div className="gradient-noise-vignette" />
    </div>
  );
}
