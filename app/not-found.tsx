import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found | Dr. Amit Aggrawal",
  description:
    "The page you asked for is not on this site. The clinic home page and the journal are one click away.",
  robots: { index: false, follow: true },
};

/**
 * 404. Next serves this with a real 404 status for any unmatched route, so the
 * status code stays correct even though the page is branded — no redirect to
 * the home page, which would tell crawlers a missing URL still exists.
 */
export default function NotFound() {
  return (
    <section className="hero" id="top" aria-labelledby="notfound-heading">
      <div className="hero-texture" aria-hidden="true" />
      <div className="hero-canvas" aria-hidden="true" />
      <div className="hero-wrap">
        <div className="container" style={{ padding: "12vh 0 8vh" }}>
          <p className="hero-credential-sub" style={{ position: "static" }}>
            404
          </p>
          <h1
            id="notfound-heading"
            style={{
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              lineHeight: 1.05,
              margin: "12px 0 20px",
            }}
          >
            This page does not exist.
          </h1>
          <p style={{ maxWidth: "42rem", marginBottom: 28 }}>
            The address may be mistyped, or the article may have been moved.
            The journal and the clinic page are one click away.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="btn btn--primary" href="/">
              Back to the clinic <span className="arrow">→</span>
            </Link>
            <Link className="btn" href="/blog">
              Read the journal
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
