"use client";

/**
 * Last-resort boundary: the root layout itself failed, so no stylesheet, no
 * fonts and no site chrome can be assumed. Everything here is inline, small and
 * readable, and it never prints the error message or a stack trace.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f5f9fd",
          color: "#0c1f33",
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "34rem" }}>
          <p
            style={{
              fontSize: 12,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#4c627a",
            }}
          >
            Noida Orthopaedic Clinic
          </p>
          <h1 style={{ fontSize: "1.8rem", lineHeight: 1.2, margin: "10px 0 12px" }}>
            The site couldn&apos;t load.
          </h1>
          <p style={{ lineHeight: 1.6, margin: "0 0 20px" }}>
            Something failed before the page could be drawn. Reload to try again,
            or call the clinic on <a href="tel:+919654085326">+91 965 408 5326</a>{" "}
            (Mon–Sat, 9 am – 10 pm).
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              font: "inherit",
              fontWeight: 600,
              padding: "12px 22px",
              borderRadius: 999,
              border: "1px solid #0a2540",
              background: "#0a2540",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Reload the page
          </button>
          {error.digest ? (
            <p style={{ marginTop: 22, fontSize: 12, color: "#4c627a" }}>
              Reference for the clinic: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
