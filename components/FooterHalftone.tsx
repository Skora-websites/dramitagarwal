"use client";

import { useEffect, useState } from "react";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
import { clinic } from "@/lib/content";

const COLUMNS = [
  {
    title: "Clinic",
    links: [
      { label: "About", href: "/#about" },
      { label: "Specialities", href: "/#specialties" },
      { label: "Journal", href: "/blog" },
      { label: "FAQs", href: "/#faq" },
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
      { label: "Book Appointment", href: "https://noidaorthopedicclinic.com/booking.php" },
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
  // Resolve the next/font family names at runtime — canvas font strings can't
  // use CSS variables directly. Display type = Archivo Black, everything else
  // (tiny footer labels included) = Manrope.
  const [family, setFamily] = useState(SANS_FALLBACK);
  const [labelFamily, setLabelFamily] = useState(SANS_FALLBACK);

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement);

    const display = styles.getPropertyValue("--font-archivo").trim();
    if (display) {
      setFamily(`${display}, "Archivo Black", "Helvetica Neue", Arial, sans-serif`);
    }

    const body = styles.getPropertyValue("--font-manrope").trim();
    if (body) {
      setLabelFamily(`${body}, ${SANS_FALLBACK}`);
    }
  }, []);

  return (
    <HalftoneWordmarkFooter
      wordmark="dr. amit"
      label={clinic.name}
      meta="©2026 · Sector 26, Noida"
      columns={COLUMNS}
      socials={SOCIALS}
      palette={{ background: "#0a2540", ink: "#edf3fa", warm: "#f2a65a" }}
      fontFamily={family}
      fontWeight={400}
      monoFamily={labelFamily}
      height="clamp(380px, 62vh, 520px)"
    />
  );
}
