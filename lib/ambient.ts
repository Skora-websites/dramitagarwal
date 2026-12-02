/**
 * Should this device animate the ambient canvas effects?
 *
 * The hero ships three canvases (kinetic grid, halftone headline, scroll burn).
 * On a phone they cost more than they give: the grid only ever responds to a
 * hover a touch screen never sends, and a mid-range CPU spends most of the
 * first paint budget feeding them. The check is deliberately conservative —
 * when it fails the effects still draw, they simply stop animating.
 *
 * Call only from the client. Everything is feature-detected, so an unsupported
 * media query or missing device hint means "not capable" rather than a throw.
 */
export function canAnimateAmbient(): boolean {
  if (typeof window === "undefined") return false;
  try {
    // Someone asking for less motion is asking for less of everything.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    // Coarse pointer = touch. No hover means no pointer-driven warp.
    if (!window.matchMedia("(pointer: fine)").matches) return false;

    const cores = navigator.hardwareConcurrency;
    if (typeof cores === "number" && cores > 0 && cores < 4) return false;

    const mem = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    if (typeof mem === "number" && mem < 4) return false;

    return true;
  } catch {
    return false;
  }
}
