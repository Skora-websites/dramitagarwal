/**
 * Gradient + grain backdrop for a section — fully static.
 *
 * History: this used to run a canvas grain that re-randomised a 128×128 tile a
 * few times a second (rAF + `toDataURL` PNG encode, per section, on every
 * phone). It cost real frames on mobile for a texture nobody can see moving.
 *
 * The grain is now the same noise tile baked once into `/images/grain.png`
 * (128×128, per-pixel alpha 18 — identical values to the old canvas) and tiled
 * by CSS. Gradients, dots and vignette are unchanged static layers. No
 * JavaScript, no canvas, no animation loop.
 */
export default function GradientNoise() {
  return (
    <div className="gradient-noise" aria-hidden>
      <div className="gradient-noise-spot gradient-noise-spot-warm" />
      <div className="gradient-noise-spot gradient-noise-spot-cool" />
      <div className="gradient-noise-dots" />
      <div className="gradient-noise-grain" />
      <div className="gradient-noise-vignette" />
    </div>
  );
}
