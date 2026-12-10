"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";
import "./carousel-squeeze.css";

/* -------------------------------------------------------------------------- */
/*                                   slides                                   */
/* -------------------------------------------------------------------------- */

export type SqueezeSlide = {
  /** Stable key. Falls back to the position in the array. */
  id?: string | number;
  /** The dark opening line under the panels. */
  title: string;
  /** The grey sentence that runs on from the title. */
  description?: string;
  /** Picture for the panel. It crops from the middle as the panel narrows. */
  image?: string;
  /** Alt text for that picture. Leave it out and the picture reads as decoration. */
  imageAlt?: string;
  /** Any CSS background — a gradient, a colour, layers. Used when there is no picture. */
  background?: string;
  /** Sits in the corner of the open panel: a wordmark, a logo, a caption. */
  overlay?: ReactNode;
  /** Text on the button. No text, no button. */
  action?: string;
  /** Where the button goes. */
  href?: string;
  /** Opens the link in a new tab. */
  target?: string;
  /** Runs instead of following `href`. */
  onAction?: () => void;
};

/* -------------------------------------------------------------------------- */
/*                                  geometry                                  */
/* -------------------------------------------------------------------------- */

/** A number is read as pixels; a string goes through as written, `2rem` and all. */
type Size = number | string;

const size = (value: Size) => (typeof value === "number" ? `${value}px` : value);

const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

/**
 * The row is four columns and a tail of slats, and it is a strip that slides
 * rather than a ring that turns.
 *
 * Four columns share out whatever is left once the open card, the slats and the
 * gaps are paid for. The open card starts from a 16:9 block and then gives a
 * little back — hence the negative first share. Column −1 and anything past
 * column 3 is a slat, so a card leaving the front simply narrows to a slat and
 * carries on out of the left edge.
 */
const SHARES = [-0.06, 0.61, 0.3, 0.15];

/** The hovered column takes more room. */
const STRETCHED = [0, 0.71, 0.4, 0.25];

/** Its neighbours give a little up to pay for it. */
const SQUEEZED = [-0.12, 0.59, 0.28, 0.13];

/** One card in the strip. `key` keeps React on the same node as the strip grows. */
type Card = { key: number; slide: number };

/* -------------------------------------------------------------------------- */
/*                                    hooks                                   */
/* -------------------------------------------------------------------------- */

/** True while the reader asks for less movement. */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  return reduced;
}

/* -------------------------------------------------------------------------- */
/*                                 component                                  */
/* -------------------------------------------------------------------------- */

export type SqueezeCarouselProps = {
  /** The panels, in the order they are read. */
  slides: SqueezeSlide[];
  /** Which panel starts open. Default `0`. */
  defaultIndex?: number;
  /** Called with the panel that just opened. */
  onIndexChange?: (index: number) => void;
  /** Height of the row. Default `clamp(180px, 32cqi, 340px)`. */
  height?: Size;
  /** Width of a slat in the tail. Default `8`. */
  slatWidth?: Size;
  /** Space between slats. Default `8`. */
  slatGap?: Size;
  /** Space between the four columns. Default `16`. */
  gap?: Size;
  /** Corner rounding on a panel. Default `6`. */
  radius?: Size;
  /** Milliseconds the slide takes. Default `1000`. */
  duration?: number;
  /** Widen the panel under the pointer. Default `true`. */
  hoverGrow?: boolean;
  /** Step on by itself. Default `false`. */
  autoplay?: boolean;
  /** Milliseconds a panel stays open under autoplay. Default `6000`. */
  interval?: number;
  /**
   * Where a slide's title sits. `"below"` (the default) prints it in the copy
   * block under the strip; `"inside"` floats it in the bottom-left corner of
   * the card and shows it only while that card is open or grown under the
   * pointer, leaving nothing under the strip.
   */
  caption?: "below" | "inside";
  /** Show the two arrow buttons. Default `true`. */
  controls?: boolean;
  /** Fill behind the button, the arrows and the focus ring. Defaults to the site's forest ink. */
  accent?: string;
  /** What sits on top of that fill — the label and the arrow heads. */
  accentForeground?: string;
  /** What a screen reader calls the carousel. Default `"Featured"`. */
  label?: string;
  /**
   * Below this container width the row stops squeezing and becomes a plain
   * one-slide carousel. Default `640`.
   */
  simpleBelow?: number;
  /** Maximum number of narrow tail slats shown on the right. Default `3`. */
  maxSlats?: number;
  /** Extra classes for a single panel. */
  panelClassName?: string;
} & Omit<ComponentProps<"div">, "onSelect">;

/**
 * A carousel that gives one panel the room and squeezes the rest into slats
 * down the right-hand side. Opening a slat widens it and slides the row along;
 * the copy and the button underneath cross-fade to match.
 */
export function SqueezeCarousel({
  slides,
  defaultIndex = 0,
  onIndexChange,
  height = "clamp(180px, 32cqi, 340px)",
  slatWidth = 8,
  slatGap = 8,
  gap = 16,
  radius = 6,
  duration = 1000,
  hoverGrow = true,
  autoplay = false,
  interval = 6000,
  caption = "below",
  controls = true,
  accent = "var(--sq-accent, var(--forest, #0a2540))",
  accentForeground = "var(--sq-accent-foreground, #f5f9fd)",
  label = "Featured",
  simpleBelow = 640,
  maxSlats = 3,
  panelClassName,
  className,
  style,
  ...props
}: SqueezeCarouselProps) {
  const count = slides.length;
  const wrap = (i: number) => ((i % count) + count) % count;

  // Four columns plus a tail of slats. Fewer slides, shorter tail.
  const slats = clamp(count - 4, 1, Math.max(1, maxSlats));
  const visible = 4 + slats;

  const reduced = useReducedMotion();
  const ms = reduced ? 0 : duration;

  const ids = useId();
  const seed = useRef(0);
  const strip = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  /* --- narrow containers ------------------------------------------------ */

  // On a phone the share maths has nothing left to give: the open card eats the
  // whole row and the columns beside it collapse to zero. Below `simpleBelow`
  // the row becomes an ordinary carousel — one full slide, slid across with the
  // same easing — which is what a thumb expects anyway.
  const [narrow, setNarrow] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => setNarrow(el.clientWidth < simpleBelow);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [simpleBelow]);

  /* --- the strip -------------------------------------------------------- */

  const window0 = () =>
    Array.from({ length: visible }, (_, p) => ({
      key: seed.current++,
      slide: wrap(defaultIndex + p),
    }));

  const [cards, setCards] = useState<Card[]>(window0);
  // Which column each card sits in: its place in the strip plus this. Stepping
  // on pushes it down, so the card that was column 0 becomes column −1 — a
  // slat, on its way out of the left edge.
  const [column, setColumn] = useState(0);
  // Read by the tidy-up below, which runs from a timer and so cannot trust a
  // value captured when it was scheduled.
  const columnRef = useRef(0);
  const forward = useRef(true);
  // How far the strip is slid, counted in slats. Normally the same as
  // `column`; it parts company for the one frame after a trim or before a
  // step back, where the strip has to move without being seen to.
  const [slid, setSlid] = useState(0);
  const [still, setStill] = useState(false);
  const [hover, setHover] = useState(-1);

  const open = cards[-column]?.slide ?? defaultIndex;
  const timers = useRef<number[]>([]);

  // The one slide on show: from the strip when the row squeezes, from a plain
  // index when it does not.
  const [simpleIndex, setSimpleIndex] = useState(defaultIndex);
  const active = narrow ? simpleIndex : open;

  const stepSimple = useCallback(
    (by: number) => setSimpleIndex((i) => clamp(i + by, 0, count - 1)),
    [count],
  );

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // A step leaves the strip longer than it needs to be. Once the movement has
  // finished, cut it back to the cards on show and put the numbers back to
  // zero — the same picture, so nothing may animate on the way.
  // Stepping on appends to the tail, stepping back prepends to the head, so
  // the cards on show are simply the last or the first of the strip. Counting
  // in from a column number instead would mean trusting a figure captured
  // before the step it belongs to had been applied — which rapid clicking
  // breaks.
  const settle = useCallback(() => {
    setCards((strip) =>
      forward.current ? strip.slice(-visible) : strip.slice(0, visible),
    );
    columnRef.current = 0;
    setColumn(0);
    setSlid(0);
    setStill(true);
  }, [visible]);

  useLayoutEffect(() => {
    if (!still) return;
    const id = requestAnimationFrame(() => setStill(false));
    return () => cancelAnimationFrame(id);
  }, [still]);

  const step = useCallback(
    (by: number) => {
      if (count < 2 || by === 0) return;

      timers.current.forEach(clearTimeout);
      timers.current = [];
      forward.current = by > 0;

      if (by > 0) {
        // The incoming slat joins the tail at full size before anything
        // moves, so the end of the row is never a slat short.
        setCards((strip) => [
          ...strip,
          ...Array.from({ length: by }, (_, k) => ({
            key: seed.current++,
            slide: wrap(strip[strip.length - 1].slide + 1 + k),
          })),
        ]);
        columnRef.current -= by;
        setColumn(columnRef.current);
        setSlid((s) => s - by);
      } else {
        // Going back, the strip has to grow at the front, which shoves
        // everything right. Slide it left by the same amount with no
        // transition, then let it ease home.
        setCards((strip) => [
          ...Array.from({ length: -by }, (_, k) => ({
            key: seed.current++,
            slide: wrap(strip[0].slide - (-by - k)),
          })),
          ...strip,
        ]);
        setSlid((s) => s + by);
        setStill(true);
        timers.current.push(window.setTimeout(() => setSlid(0), 0));
      }

      timers.current.push(window.setTimeout(settle, ms + 20));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [count, ms, settle],
  );

  const go = useCallback(
    (to: number) => {
      const here = open;
      if (to === here) return;
      const forward = wrap(to - here);
      step(forward <= count / 2 ? forward : forward - count);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, count, step],
  );

  useEffect(() => {
    onIndexChange?.(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  /* --- autoplay --------------------------------------------------------- */

  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!autoplay || paused || reduced || count < 2) return;
    const timer = window.setTimeout(
      () => (narrow ? setSimpleIndex((i) => (i + 1) % count) : step(1)),
      interval,
    );
    return () => clearTimeout(timer);
  }, [autoplay, paused, reduced, count, active, interval, step, narrow]);

  /* --- keyboard --------------------------------------------------------- */

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number | undefined> = {
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    const by = moves[event.key];
    if (by === undefined) return;
    event.preventDefault();
    if (narrow) stepSimple(by);
    else step(by);
  };

  if (!count) return null;

  /* --- render ----------------------------------------------------------- */

  // With the title living in the card, the copy block is only needed when a
  // slide still has a description or a button to print.
  const hasCopy =
    caption === "below" || slides.some((slide) => slide.description || slide.action);

  const slat = size(slatWidth);
  const shares = hoverGrow && hover >= 0 && hover <= 3 && !reduced ? null : SHARES;

  /** The share a column takes, once the pointer has had its say. */
  const shareOf = (col: number) => {
    if (shares) return SHARES[col];
    return hover === col ? STRETCHED[col] : SQUEEZED[col];
  };

  /** A column's width, worked out in CSS so nothing needs measuring. */
  const widthOf = (col: number) => {
    if (col < 0 || col > 3) return slat;
    if (col === 0)
      return `calc(var(--sq-hero) + var(--sq-room) * ${shareOf(0)})`;
    return `calc(var(--sq-room) * ${shareOf(col)})`;
  };

  const vars = {
    // A single full-width slide reads better at roughly 4:3 than the short
    // strip height that suits the squeezed row.
    "--sq-h": narrow ? "clamp(200px, 72cqi, 420px)" : size(height),
    "--sq-gap": size(gap),
    "--sq-slat-gap": size(slatGap),
    "--sq-radius": size(radius),
    "--sq-ms": `${ms}ms`,
    // easeOutExpo, the curve the original slides on
    "--sq-ease": "cubic-bezier(0.16, 1, 0.3, 1)",
    "--sq-fill": accent,
    "--sq-on-fill": accentForeground,
    "--sq-muted": "var(--bone-2, #e1eaf5)",
    // A 16:9 block sets both the open card and the size every picture is
    // drawn at, so a picture keeps one scale however narrow its card gets.
    "--sq-hero": "calc(var(--sq-h) * 16 / 9)",
    "--sq-room": `calc(100cqi - var(--sq-hero) - ${slats} * var(--sq-slat-gap) - 3 * var(--sq-gap) - ${slats} * ${slat})`,
  } as CSSProperties;

  const move = `translateX(calc(${slid} * (${slat} + var(--sq-gap))))`;

  return (
    <div
      ref={root}
      className={cn("sq-root", narrow && "sq-root--single", className)}
      // The breakpoints and widths below read the width this carousel is
      // given, not the width of the window.
      style={{ ...vars, ...style }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHover(-1);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      {...props}
    >
      {controls && count > 1 && (
        <div className="sq-controls">
          <Arrow
            back
            label="Previous"
            disabled={narrow && simpleIndex === 0}
            onClick={() => (narrow ? stepSimple(-1) : step(-1))}
          />
          <Arrow
            label="Next"
            disabled={narrow && simpleIndex === count - 1}
            onClick={() => (narrow ? stepSimple(1) : step(1))}
          />
        </div>
      )}

      {narrow ? (
        <div className="sq-viewport">
          <div
            role="tablist"
            aria-label={label}
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            className="sq-strip sq-strip--single"
            style={{
              transform: `translateX(calc(${-simpleIndex} * 100%))`,
              transition: `transform var(--sq-ms) var(--sq-ease)`,
            }}
          >
            {slides.map((slide, i) => (
              <button
                key={slide.id ?? i}
                type="button"
                role="tab"
                id={`${ids}-tab-one-${i}`}
                aria-selected={i === simpleIndex}
                aria-controls={hasCopy ? `${ids}-panel` : undefined}
                aria-label={slide.title}
                tabIndex={i === simpleIndex ? 0 : -1}
                onClick={() => setSimpleIndex(i)}
                className={cn("sq-panel sq-panel--single", panelClassName)}
              >
                <Picture slide={slide} />

                {caption === "inside" && (
                  <span
                    aria-hidden="true"
                    className="sq-caption"
                    style={{ opacity: i === simpleIndex ? 1 : 0 }}
                  >
                    <span className="sq-caption-title">{slide.title}</span>
                  </span>
                )}

                {slide.overlay && (
                  <span
                    aria-hidden="true"
                    className="sq-overlay"
                    style={{
                      opacity: i === simpleIndex ? 1 : 0,
                      transition: `opacity var(--sq-ms) var(--sq-ease)`,
                    }}
                  >
                    {slide.overlay}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
      <div className="sq-viewport">
        <div
          ref={strip}
          role="tablist"
          aria-label={label}
          aria-orientation="horizontal"
          onKeyDown={onKeyDown}
          className="sq-strip"
          style={{
            transform: move,
            transition: still ? "none" : `transform var(--sq-ms) var(--sq-ease)`,
          }}
        >
          {cards.map((card, place) => {
            const col = place + column;
            const slide = slides[card.slide];
            const front = col === 0;

            return (
              <button
                key={card.key}
                type="button"
                role="tab"
                id={`${ids}-tab-${card.key}`}
                aria-selected={front}
                aria-controls={hasCopy ? `${ids}-panel` : undefined}
                aria-label={slide.title}
                tabIndex={front ? 0 : -1}
                onMouseMove={() => hoverGrow && setHover(col)}
                onClick={() => col > 0 && step(col)}
                className={cn("sq-panel", panelClassName)}
                style={{
                  width: widthOf(col),
                  marginLeft:
                    place === 0
                      ? 0
                      : col < 4
                        ? "var(--sq-gap)"
                        : "var(--sq-slat-gap)",
                  borderRadius: `min(var(--sq-radius), calc(${widthOf(col)} / 2))`,
                  transitionProperty: "width, margin-left",
                  transitionDuration: still ? "0s" : "var(--sq-ms)",
                  transitionTimingFunction: "var(--sq-ease)",
                }}
              >
                <Picture slide={slide} />

                {caption === "inside" && (
                  <span
                    aria-hidden="true"
                    className="sq-caption"
                    style={{
                      opacity:
                        front || (hoverGrow && !reduced && hover === col)
                          ? 1
                          : 0,
                    }}
                  >
                    <span className="sq-caption-title">{slide.title}</span>
                  </span>
                )}

                {slide.overlay && (
                  <span
                    aria-hidden="true"
                    className="sq-overlay"
                    style={{
                      opacity: front ? 1 : 0,
                      transition: `opacity var(--sq-ms) var(--sq-ease)`,
                    }}
                  >
                    {slide.overlay}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      )}

      {hasCopy && (
        <div id={`${ids}-panel`} role="tabpanel" aria-live="polite" className="sq-copy">
          {slides.map((slide, i) => {
            const shown = i === active;

            return (
              <div
                key={slide.id ?? i}
                aria-hidden={!shown}
                className="sq-slide"
                style={{
                  opacity: shown ? 1 : 0,
                  visibility: shown ? "visible" : "hidden",
                  pointerEvents: shown ? "auto" : "none",
                  transition: `opacity var(--sq-ms) var(--sq-ease), visibility var(--sq-ms)`,
                }}
              >
                <p className="sq-text">
                  {caption === "below" && (
                    <span className="sq-slide-title">{slide.title}</span>
                  )}
                  {slide.description && (
                    <>
                      {caption === "below" ? " " : null}
                      <span className="sq-slide-desc">{slide.description}</span>
                    </>
                  )}
                </p>

                {slide.action && <Action slide={slide} shown={shown} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   pieces                                   */
/* -------------------------------------------------------------------------- */

/**
 * Drawn at a fixed 16:9 block and centred, never at the width of its card.
 * Left to itself `object-fit: cover` reads whichever edge binds — height while
 * the card is a slat, width once it opens — so the picture would rescale
 * mid-slide and be resampled every frame. One block means one scale: the card
 * only ever changes how much of it you can see.
 */
function Picture({ slide }: { slide: SqueezeSlide }) {
  const box = {
    width: "var(--sq-hero)",
    minWidth: "100%",
  } as const;

  if (slide.image) {
    return (
      <span className="sq-picture" style={box}>
        <Image
          src={slide.image}
          alt={slide.imageAlt ?? ""}
          fill
          draggable={false}
          sizes="(max-width: 767px) 78vw, 46vw"
          className="sq-picture-img"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="sq-picture"
      style={{ background: slide.background, ...box }}
    />
  );
}

function Arrow({
  back = false,
  label,
  disabled = false,
  onClick,
}: {
  back?: boolean;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="sq-arrow"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path
          d={
            back
              ? "M9.6 2.6 5.1 7.1h9.1v1.8H5.1l4.5 4.5-1.2 1.2-6-6L1.8 8l.6-.6 6-6 1.2 1.2Z"
              : "M6.4 2.6l4.5 4.5H1.8v1.8h9.1l-4.5 4.5 1.2 1.2 6-6 .6-.6-.6-.6-6-6-1.2 1.2Z"
          }
        />
      </svg>
    </button>
  );
}

/** The button under the copy. A link when it has an `href`, a button otherwise. */
function Action({ slide, shown }: { slide: SqueezeSlide; shown: boolean }) {
  const inside = (
    <>
      {slide.action}
      <svg width="6" height="9" viewBox="0 0 6 9" fill="none" aria-hidden="true">
        <path
          d="M1.2 1 4.7 4.5 1.2 8"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );

  if (slide.href) {
    return (
      <a
        href={slide.href}
        target={slide.target}
        rel={slide.target === "_blank" ? "noreferrer" : undefined}
        tabIndex={shown ? 0 : -1}
        onClick={slide.onAction}
        className="sq-action"
      >
        {inside}
      </a>
    );
  }

  return (
    <button
      type="button"
      tabIndex={shown ? 0 : -1}
      onClick={slide.onAction}
      className="sq-action"
    >
      {inside}
    </button>
  );
}

export default SqueezeCarousel;
