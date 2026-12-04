"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScrollBurnTextProps {
  /**
   * The blocks, read in order. Each one comes up out of the dark, passes the
   * lens and burns off, uncovering the next one standing behind it.
   */
  sections: string[];
  /**
   * One picture per block, in the same order. A picture stands behind its copy,
   * opening small and growing to fill the frame as that copy is read, then
   * dissolving into the next one as the copy burns. Leave an entry out and that
   * block keeps the flat ground.
   */
  images?: (string | undefined)[];
  /** Line shown on the opening frame, before the first block is close enough to read. Fades out on the first flick of scroll. */
  hint?: React.ReactNode;
  /** Scroll distance each block gets. Taller is slower. Default `"100svh"`. */
  runway?: string;
  /** Scrollable ancestor to track instead of the page — pass this when pinning inside a bounded panel. */
  container?: React.RefObject<HTMLElement | null>;
  className?: string;
}

/**
 * Film grain, as a tiled SVG rather than a bitmap: it is the one texture here
 * that has to sit over the whole frame, and a few hundred bytes of turbulence
 * beats shipping a PNG large enough not to visibly repeat. The gamma on alpha
 * is what keeps it grain — raw turbulence averages half opaque, which is a grey
 * wash over the frame rather than specks on it.
 */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='gamma' exponent='4'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

/** Progress through a block's own slot at which it starts to burn. */
const BURN_AT = 0.62;
/** How much of the slot the burn takes to eat the block whole. */
const BURN_SPAN = 0.38;
/** Slots of approach before the first block reaches the front. */
const LEAD = 0.7;
/** Alpha of a block still standing behind the one up front. */
const DIM = 0.3;
/**
 * How far into its own fade the first block already is on the opening frame.
 * Without it the runway opens on an empty frame: the first block sits exactly
 * at the start of its ramp, which is zero, and there is nothing to scroll
 * toward. A shape this faint at the far end of the room is the whole cue.
 */
const OPEN = 0.22;
/** Distance a block is born at, in units of the distance it is read at. */
const FAR = 4;
/** Distance it has closed to by the time it is gone — a quarter of reading distance is four times the size. */
const NEAR = 0.25;
/**
 * Burn a single glyph fades over. Kept in step with the `0.09` in the glyph's
 * own opacity, which has to be a literal so the stylesheet can see the class.
 */
const RAMP = 0.09;

/** How much of the frame a picture fills when it first opens. */
const SHOT_FROM = 0.55;
/** Corner rounding it carries while small, in px — it squares off as it grows. */
const SHOT_RADIUS = 26;

/** Ease for the picture's growth: quick off the mark, slow into rest. */
const easeOut = (v: number) => 1 - (1 - v) ** 3;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A block of copy as one span per glyph, as an HTML string.
 *
 * The burn needs a box per character, which is ~180 elements a block and ~730
 * for the piece. Written as JSX those are 730 fibres the reconciler has to walk
 * on the main thread during hydration, and none of them ever change: the effect
 * writes `--t`, `--b` and transforms, never the character. `dangerouslySetInnerHTML`
 * hands the same markup to the parser and leaves React out of it entirely, which
 * is most of a 500 ms long task on a throttled phone.
 *
 * Spaces stay as bare text so the line wraps naturally.
 */
function glyphHtml(body: string) {
  let out = "";
  for (const ch of body) {
    if (ch === " ") {
      out += " ";
      continue;
    }
    out += `<span class="sbt-glyph">${
      ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch
    }</span>`;
  }
  return out;
}

/**
 * Tracks `prefers-reduced-motion`. Straight off matchMedia rather than out of an
 * animation library — the burn writes its own styles, so a motion dependency
 * would be carried for this one boolean.
 */
function useReducedMotion() {
  const [reduce, setReduce] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduce(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return reduce;
}

export function ScrollBurnText({
  sections,
  images = [],
  hint = "scroll down",
  runway = "100svh",
  container,
  className,
}: ScrollBurnTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const runwayRef = React.useRef<HTMLDivElement>(null);
  const frameRef = React.useRef<HTMLDivElement>(null);
  const counterRef = React.useRef<HTMLDivElement>(null);
  const hintRef = React.useRef<HTMLDivElement>(null);
  const blockRefs = React.useRef<(HTMLParagraphElement | null)[]>([]);
  const shotRefs = React.useRef<(HTMLSpanElement | null)[]>([]);

  const count = sections.length;

  // Read inside the scroll handler so retyping the copy does not tear the
  // listener down and rebuild it.
  const total = React.useRef(count);
  total.current = count;

  React.useEffect(() => {
    if (prefersReducedMotion) return;
    const el = runwayRef.current;
    if (!el) return;
    const containerEl = container?.current ?? null;
    const win = el.ownerDocument.defaultView ?? window;
    const scroller: HTMLElement | Window = containerEl ?? win;

    // Where a glyph sits in its block is a wrap-time fact, so the burn order is
    // measured once rather than derived from the character index: index order
    // would eat the copy in reading order, which is a wipe, not a burn.
    const measure = () => {
      blockRefs.current.forEach((block) => {
        if (!block) return;
        const w = block.offsetWidth || 1;
        const h = block.offsetHeight || 1;
        (Array.from(block.children) as HTMLElement[]).forEach((node) => {
          const x = (node.offsetLeft + node.offsetWidth / 2) / w;
          const y = (node.offsetTop + node.offsetHeight / 2) / h;
          // Two crossed waves instead of a noise field: they cost two sines and
          // land their blobs at the scale of a few glyphs, which is the bite a
          // real burn takes. A per-glyph random would give static, not holes.
          const blob =
            0.5 +
            0.28 * Math.sin(x * 11.3 + y * 6.1 + 1.7) +
            0.22 * Math.sin(x * 5.7 - y * 13.9 + 4.2);
          // Middle of the block goes first and the corners hold out longest,
          // so the copy is eaten from the inside the way paper takes a flame.
          const middle = Math.hypot(x - 0.5, (y - 0.5) * 1.15) / 0.62;
          node.style.setProperty(
            "--t",
            `${clamp01(0.05 + 0.55 * middle + 0.45 * blob)}`,
          );
        });
      });
    };

    // Only the block that is actually burning needs its progress rewritten. The
    // rest hold at 0 or 1, and writing those every frame would recalculate a few
    // hundred glyph opacities for nothing.
    const burnt: number[] = [];
    // Last painted values per block. A frame that changes nothing then writes
    // nothing, which keeps the style engine from re-resolving a few hundred
    // glyphs on every scroll tick.
    const painted: { vis: string; alpha: number; scale: number }[] = [];
    // Same idea for the pictures: one object per shot, rewritten only when the
    // numbers actually move.
    const paintedShots: { alpha: number; scale: number }[] = [];
    let active = -1;
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      // The frame is the stable measure of the viewport: its height is fixed in
      // svh, so progress cannot jump when a phone's toolbar slides away.
      const viewport = containerEl
        ? containerEl.clientHeight
        : frameRef.current?.clientHeight || win.innerHeight;
      const top = containerEl
        ? rect.top - containerEl.getBoundingClientRect().top
        : rect.top;
      const p = clamp01(-top / (rect.height - viewport || 1));

      const count = total.current;
      // One slot per block. The runway stops with the last block at the moment
      // its burn would start, so the piece ends on that copy whole rather than
      // on a frame of ash.
      const t = -LEAD + p * (count - 1 + LEAD + BURN_AT);
      let front = 0;

      blockRefs.current.forEach((block, i) => {
        const wrap = block?.parentElement;
        if (!block || !wrap) return;
        const q = t - i;
        if (q > 1) front = Math.min(i + 1, count - 1);

        const alpha =
          clamp01((q + LEAD + OPEN) / 0.45) *
          (DIM + (1 - DIM) * clamp01(q / 0.45));
        const last = painted[i] ?? { vis: "", alpha: -1, scale: -1 };

        // Nothing to paint before it arrives, and nothing left of it once the
        // burn has run — the last block never reaches that, so this only ever
        // clears blocks that are already ash.
        if (alpha <= 0 || q > 1) {
          if (last.vis !== "hidden") {
            wrap.style.visibility = "hidden";
            painted[i] = { vis: "hidden", alpha: -1, scale: -1 };
          }
          return;
        }
        if (last.vis !== "visible") {
          wrap.style.visibility = "visible";
          last.vis = "visible";
        }
        if (Math.abs(alpha - last.alpha) > 0.002) {
          wrap.style.opacity = `${alpha}`;
          last.alpha = alpha;
        }
        // A lens, not an easing. Distance falls at a steady rate and size is one
        // over distance, so a block creeps while it is far off and rushes once
        // it is close — the same curve anything coming at you actually follows.
        // Doubling at a fixed rate instead would read as a flat zoom.
        const depth = Math.max(
          FAR - ((FAR - NEAR) * (q + LEAD)) / (1 + LEAD),
          NEAR,
        );
        const scale = 1 / depth;
        if (Math.abs(scale - last.scale) > 0.0005) {
          wrap.style.transform = `scale(${scale})`;
          last.scale = scale;
        }
        painted[i] = last;

        // Run past 1 by the width of a glyph's own fade, or the glyph holding
        // the highest threshold is still half lit when the burn is over.
        const burn = clamp01((q - BURN_AT) / BURN_SPAN) * (1 + RAMP);
        if (burnt[i] !== burn) {
          burnt[i] = burn;
          block.style.setProperty("--b", `${burn}`);
          // The split follows this block's own burn, so the type comes apart
          // optically at the moment it comes apart physically — and the one
          // arriving behind it stays clean.
          block.style.setProperty("--ab", `${0.35 + burn * 2.6}`);
        }
      });

      // The picture behind each block. It opens at a fraction of the frame as
      // its copy comes forward, grows to fill it by the time the copy is read,
      // and dissolves as that copy burns — so the scene turns over with the
      // text instead of beside it. A block with no picture is skipped.
      shotRefs.current.forEach((shot, i) => {
        if (!shot) return;
        const q = t - i;
        // The opening offset is the one the copy gets, so the first picture is
        // already on the frame that pins rather than blooming out of flat navy
        // a beat later.
        const add = clamp01((q + LEAD + OPEN) / 0.4);
        const fade = 1 - clamp01((q - BURN_AT) / (1 - BURN_AT));
        const alpha = add * fade;
        const last = paintedShots[i] ?? { alpha: -1, scale: -1 };

        if (alpha <= 0.001) {
          if (last.alpha !== 0) {
            shot.style.opacity = "0";
            last.alpha = 0;
          }
          paintedShots[i] = last;
          return;
        }

        if (Math.abs(alpha - last.alpha) > 0.002) {
          shot.style.opacity = `${alpha}`;
          last.alpha = alpha;
        }

        const grow = easeOut(clamp01((q + LEAD) / (1 + LEAD)));
        const scale = SHOT_FROM + (1 - SHOT_FROM) * grow;
        if (Math.abs(scale - last.scale) > 0.0005) {
          shot.style.transform = `scale(${scale})`;
          shot.style.borderRadius = `${SHOT_RADIUS * (1 - grow)}px`;
          last.scale = scale;
        }
        paintedShots[i] = last;
      });

      // Off by the time the first block is anywhere near readable.
      if (hintRef.current) {
        hintRef.current.style.opacity = `${clamp01(1 - p / 0.08)}`;
      }

      if (active !== front) {
        active = front;
        if (counterRef.current) {
          counterRef.current.textContent = `${String(front + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = win.requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    win.addEventListener("resize", onResize);
    // The column re-wraps when the panel does, and every threshold is pinned to
    // where a glyph landed, so a resized panel needs a fresh measure even when
    // nothing scrolled.
    const ro = containerEl ? new ResizeObserver(onResize) : null;
    if (containerEl && ro) ro.observe(containerEl);

    return () => {
      scroller.removeEventListener("scroll", onScroll);
      win.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (raf) win.cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion, container]);

  // `relative` so the glyphs measure against the block rather than against the
  // frame — they are laid out in the block, but their offsets are reported
  // against the nearest positioned ancestor.
  // The type is sized off the frame rather than off breakpoints, and off the
  // same number as the column: a block has to hold its share of the frame at
  // reading distance, and stepping the size while the column scales smoothly
  // leaves it a third of the height it should be between two breakpoints.
  const column = "sbt-column";

  if (prefersReducedMotion) {
    return (
      <div className={cn("sbt-root sbt-root--static", className)}>
        <div className="sbt-static-grid">
          {sections.map((body, i) => (
            <div key={i} className="sbt-static-block">
              {images[i] ? (
                <img
                  src={images[i]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="sbt-static-img"
                />
              ) : null}
              <p className={cn(column, "sbt-column--static")}>{body}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("sbt-root", className)}>
      <div
        ref={runwayRef}
        style={{ height: `calc(${runway} * ${count} * var(--sbt-k, 1))` }}
        className="sbt-runway"
      >
        <div ref={frameRef} className="sbt-frame">
          {/* Pictures first, so the copy and the grain always paint over them. */}
          <div className="sbt-shots" aria-hidden="true">
            {sections.map((_, i) =>
              images[i] ? (
                <span
                  key={i}
                  ref={(node) => {
                    shotRefs.current[i] = node;
                  }}
                  className="sbt-shot"
                >
                  <img
                    src={images[i]}
                    alt=""
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="sbt-shot-img"
                  />
                </span>
              ) : null,
            )}
          </div>
          {/* The veil that keeps white type legible over a photograph, tinted
              to the section's navy so the frame still reads as one surface. */}
          <div className="sbt-scrim" aria-hidden="true" />

          <div
            ref={counterRef}
            className="sbt-counter"
          />

          {hint ? (
            <div
              ref={hintRef}
              className="sbt-hint"
            >
              {/* The rule under it is the direction. The word alone reads as a
                  label on the frame rather than an instruction to the reader. */}
              <span>{hint}</span>
            </div>
          ) : null}

          {sections.map((body, i) => (
            <div
              key={i}
              // Hidden until the first frame places it, so the blocks never
              // flash stacked on top of each other.
              style={{ visibility: "hidden" }}
              className="sbt-block-wrap"
              aria-hidden
            >
              <p
                ref={(node) => {
                  blockRefs.current[i] = node;
                }}
                className={column}
                style={
                  {
                    "--b": 0,
                    "--ab": 0.35,
                    // The RGB split is two shadows rather than two more copies
                    // of the copy: same fringe, a third of the DOM, and it
                    // widens off the same number that is eating the glyphs.
                    textShadow:
                      "calc(var(--ab) * -1px) 0 rgb(255 45 85 / 0.85), calc(var(--ab) * 1px) 0 rgb(0 225 255 / 0.85)",
                  } as React.CSSProperties
                }
                // Not React children on purpose — see `glyphHtml`.
                dangerouslySetInnerHTML={{ __html: glyphHtml(body) }}
              />
            </div>
          ))}

          <div
            aria-hidden
            className="sbt-grain"
            style={{ backgroundImage: GRAIN, backgroundSize: "180px" }}
          />

          {/* The visual layer is split to the glyph, which assistive tech reads
              as loose letters, so the copy is carried once more intact. */}
          <p className="visually-hidden">{sections.join(" ")}</p>
        </div>
      </div>
    </div>
  );
}

export default ScrollBurnText;
