"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Site-level error boundary.
 *
 * Any uncaught render error below the root layout lands here instead of the
 * framework's own crash page. The copy separates "our side failed" from "your
 * connection failed", states that nothing was changed, and offers a retry plus
 * a way to reach a human — a clinic page is a place people arrive in pain.
 */
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Diagnostic only: the browser console is not a user-facing surface.
    console.error("[site] render failed", error);
  }, [error]);

  return (
    <section className="hero" id="top" aria-labelledby="error-heading">
      <div className="hero-texture" aria-hidden="true" />
      <div className="hero-canvas" aria-hidden="true" />
      <div className="hero-wrap">
        <div className="container" style={{ padding: "12vh 0 8vh" }}>
          <p className="hero-credential-sub" style={{ position: "static" }}>
            Something went wrong
          </p>
          <h1
            id="error-heading"
            style={{
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              lineHeight: 1.05,
              margin: "12px 0 20px",
            }}
          >
            We couldn&apos;t load this page.
          </h1>
          <p style={{ maxWidth: "42rem", marginBottom: 12 }} role="alert">
            The problem is on our side, not yours, and nothing you entered was
            submitted. Trying again usually works.
          </p>
          <p style={{ maxWidth: "42rem", marginBottom: 28 }}>
            If it keeps happening, call the clinic on{" "}
            <a href="tel:+919654085326">+91 965 408 5326</a> (Mon–Sat, 9 am – 10 pm).
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button type="button" className="btn btn--primary" onClick={reset}>
              Try again
            </button>
            <Link className="btn" href="/">
              Back to the clinic
            </Link>
          </div>
          {error.digest ? (
            <p style={{ marginTop: 24, fontSize: 12, opacity: 0.6 }}>
              Reference for the clinic: {error.digest}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
