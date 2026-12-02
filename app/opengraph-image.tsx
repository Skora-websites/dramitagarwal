import { ImageResponse } from "next/og";

import { clinic } from "@/lib/content";

/**
 * Social share card, drawn at the size every major network crops from (1200×630,
 * 1.91:1). It is generated rather than shipped as a photo so the type is exact,
 * legible at thumbnail size, and cannot drift out of date with the clinic's
 * name — and so nothing has to be re-exported when the copy changes.
 */

export const alt =
  "Dr. Amit Aggrawal — orthopaedic surgeon at Noida Orthopaedic Clinic, Sector 26, Noida";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a2540",
          padding: "64px 72px",
          color: "#edf3fa",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", width: 56, height: 6, backgroundColor: "#f2a65a" }} />
          <div
            style={{
              display: "flex",
              fontSize: 24,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#9db4cc",
            }}
          >
            {clinic.name}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, letterSpacing: -2 }}>
            Dr. Amit Aggrawal
          </div>
          <div style={{ display: "flex", fontSize: 40, lineHeight: 1.2, marginTop: 18, color: "#f2a65a" }}>
            Orthopaedic Surgeon · Noida
          </div>
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.35, marginTop: 26, color: "#c9d8e8" }}>
            Joint replacement · Spine · Sports injury
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 22,
            color: "#9db4cc",
            borderTop: "1px solid #1d3a5c",
            paddingTop: 22,
          }}
        >
          <div style={{ display: "flex" }}>Sector 26, Noida · M.B.B.S, M.S (Ortho)</div>
          <div style={{ display: "flex" }}>noidaorthopedicclinic.com</div>
        </div>
      </div>
    ),
    size,
  );
}
