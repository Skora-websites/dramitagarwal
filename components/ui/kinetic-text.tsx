import { Fragment, type CSSProperties } from "react";

export interface KineticTextProps {
  text: string;
  mode?: "scrub" | "cinema";
  className?: string;
}

/**
 * Typographic scroll animation.
 *
 * - `mode="cinema"`: splits headlines into per-letter spans (wrapped by word so
 *   lines never break mid-word) that bloom left-to-right (`40ms` stagger) from
 *   blurred/offset to crisp on entrance.
 * - `mode="scrub"`: splits prose into word spans scrubbed continuously via
 *   `--typo-p` as the block moves through the reading zone.
 */
export default function KineticText({
  text,
  mode = "scrub",
  className,
}: KineticTextProps) {
  const words = text.trim().split(/\s+/).filter(Boolean);

  if (mode === "cinema") {
    let letterIndex = 0;

    return (
      <span
        className={className ? `kt-root ${className}` : "kt-root"}
        data-typo="cinema"
        data-cinema-reveal="letters"
      >
        <span className="visually-hidden">{text}</span>
        <span aria-hidden="true">
          {words.map((word, wordIndex) => {
            const chars = Array.from(word);
            return (
              <Fragment key={`${wordIndex}-${word}`}>
                <span className="kt-word-wrap">
                  {chars.map((char) => {
                    const ci = letterIndex++;
                    return (
                      <span
                        key={`${ci}-${char}`}
                        className="kt-char"
                        style={{ "--ci": ci } as CSSProperties}
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>
                {wordIndex < words.length - 1 ? " " : null}
              </Fragment>
            );
          })}
        </span>
      </span>
    );
  }

  const count = Math.max(1, words.length);

  return (
    <span
      className={className ? `kt-root ${className}` : "kt-root"}
      data-typo="scrub"
      style={{ "--wc": count } as CSSProperties}
    >
      {words.map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          <span className="kt-word" style={{ "--wi": index } as CSSProperties}>
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
