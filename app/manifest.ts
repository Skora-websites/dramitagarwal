import type { MetadataRoute } from "next";

import { clinic } from "@/lib/content";

/**
 * Web app manifest. It ties the browser-facing identity to the same icons the
 * head already references (`app/icon.png`, `app/apple-icon.png`), so a phone
 * that adds the site to its home screen shows the clinic mark rather than a
 * screenshot of the page.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${clinic.name} — Dr. Amit Aggrawal, Sports Injury Surgeon`,
    short_name: "Sports Wala Doctor",
    description:
      "Sports injury care in Sector 26, Noida: ACL and knee ligament injuries, shoulder and rotator cuff care, and return-to-play rehabilitation with Dr. Amit Aggrawal.",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#0a2540",
    lang: "en-IN",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
