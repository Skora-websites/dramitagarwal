"use client";

import { useEffect, useState } from "react";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { clinic } from "@/lib/content";

const COLUMNS = [
  {
    title: "Clinic",
    links: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Contact", book: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: clinic.phone, href: clinic.phoneHref },
      { label: clinic.email, href: `mailto:${clinic.email}` },
      { label: "WhatsApp", href: `https://wa.me/${clinic.whatsapp}` },
    ],
  },
  {
    title: "Visit",
    links: [
      { label: "Book Appointment", book: true },
      { label: "Sector 26, Noida", href: clinic.maps },
    ],
  },
];

const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

const SOCIAL_ICONS = {
  facebook: (
    <svg {...ICON_PROPS}>
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.12-2.41-.12-2.39 0-4.02 1.46-4.02 4.13v2.29H8.55V13h2.72v8z" />
    </svg>
  ),
  instagram: (
    <svg {...ICON_PROPS}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  youtube: (
    <svg {...ICON_PROPS}>
      <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
      <path d="M10.5 9.6l5 2.4-5 2.4z" fill="currentColor" stroke="none" />
    </svg>
  ),
};

const SOCIALS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/noidaorthopediccenter",
    icon: SOCIAL_ICONS.facebook,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/dramitaggrawal/",
    icon: SOCIAL_ICONS.instagram,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@noidaorthopaediccenter",
    icon: SOCIAL_ICONS.youtube,
  },
];

const SANS_FALLBACK = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export default function FooterHalftone() {
  // Resolve the next/font family at runtime — canvas font strings can't use
  // CSS variables directly. The wordmark is Archivo Black; the small print
  // stays on the Helvetica body stack.
  const [family, setFamily] = useState(SANS_FALLBACK);

  useEffect(() => {
    const display = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-archivo")
      .trim();
    if (display) {
      setFamily(`${display}, "Archivo Black", "Helvetica Neue", Arial, sans-serif`);
    }
  }, []);

  return (
    <HalftoneWordmarkFooter
      wordmark="dr. amit"
      label={clinic.name}
      meta="©2026 · Sector 26, Noida"
      columns={COLUMNS}
      socials={SOCIALS}
      palette={{
        background: "#d9e6f5",
        backgroundTo: "#b7cde9",
        ink: "#0a2540",
        warm: "#2e66c4",
      }}
      fontFamily={family}
      fontWeight={400}
      monoFamily={SANS_FALLBACK}
      /* A little taller than it was: the wordmark is now held clear of the
         socials row, and on a phone the old 520px cap left the word a sliver
         once that clearance was paid for. */
      height="clamp(420px, 66svh, 560px)"
    />
  );
}
