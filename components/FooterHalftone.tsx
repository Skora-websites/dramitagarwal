"use client";

import { useEffect, useState } from "react";
import HalftoneWordmarkFooter from "@/components/ui/halftone-wordmark-footer";
export type FooterContact = {
  phone: string;
  email: string;
  address: string;
  mapUrl: string;
};

export type FooterSocial = { label: string; href: string };

function columnsFor(contact: FooterContact, whatsapp: string) {
  const tel = contact.phone.replace(/[^0-9+]/g, "");
  return [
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
        { label: contact.phone, href: `tel:${tel}` },
        { label: contact.email, href: `mailto:${contact.email}` },
        {
          label: "WhatsApp",
          href: whatsapp ? `https://wa.me/${whatsapp}` : "#",
        },
      ],
    },
    {
      title: "Visit",
      links: [
        { label: "Book Appointment", book: true },
        { label: contact.address, href: contact.mapUrl },
      ],
    },
  ];
}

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

function socialsFor(socials: FooterSocial[]) {
  return socials.map((social) => ({
    label: social.label,
    href: social.href,
    icon:
      SOCIAL_ICONS[social.label.toLowerCase() as keyof typeof SOCIAL_ICONS] ??
      SOCIAL_ICONS.facebook,
  }));
}

const SANS_FALLBACK = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export default function FooterHalftone({
  contact,
  socials,
  whatsapp,
  siteName,
}: {
  contact: FooterContact;
  socials: FooterSocial[];
  whatsapp: string;
  siteName: string;
}) {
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
      label={siteName}
      meta="©2026 · Sector 26, Noida"
      columns={columnsFor(contact, whatsapp)}
      socials={socialsFor(socials)}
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
