import type { Metadata } from "next";
import { Archivo_Black, Manrope } from "next/font/google";
import Navbar from "@/components/Navbar";
import FooterHalftone from "@/components/FooterHalftone";
import { CtaBand } from "@/components/ui/cta-band";
import ScrollReveal from "@/components/ScrollReveal";
import { clinic } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import "./arden.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo",
  display: "swap",
});

const title = "Dr. Amit Aggrawal | Orthopaedic Surgeon, Noida";
const description =
  "Dr. Amit Aggrawal — M.B.B.S, M.S (Orthopaedic Surgeon). Joint replacement, spine and sports injury specialist with 18+ years of experience at Noida Orthopaedic Clinic, Sector 26.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: clinic.name,
  keywords: [
    "orthopaedic surgeon Noida",
    "knee replacement Noida",
    "hip replacement Noida",
    "ACL surgery Noida",
    "spine surgeon Noida",
    "Dr Amit Aggrawal",
    "Noida Orthopaedic Clinic",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: clinic.name,
    locale: "en_IN",
    title,
    description,
    images: [
      {
        url: "/images/portrait.jpg",
        width: 880,
        height: 1184,
        alt: "Dr. Amit Aggrawal, orthopaedic surgeon in Noida",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/portrait.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": ["Physician", "MedicalClinic"],
  "@id": `${SITE_URL}/#clinic`,
  name: clinic.name,
  alternateName: "Dr. Amit Aggrawal — Orthopaedic Surgeon, Noida",
  description,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/images/portrait.jpg`,
  telephone: "+919654085326",
  email: clinic.email,
  medicalSpecialty: "Orthopedic",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Ground Floor, B2, Sector 26",
    addressLocality: "Noida",
    addressRegion: "Uttar Pradesh",
    postalCode: "201301",
    addressCountry: "IN",
  },
  areaServed: {
    "@type": "City",
    name: "Noida",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "09:00",
      closes: "22:00",
    },
  ],
  sameAs: clinic.socials.map((social) => social.href),
  founder: {
    "@type": "Person",
    name: "Dr. Amit Aggrawal",
    jobTitle: "Orthopaedic Surgeon",
    medicalSpecialty: "Orthopedic",
    alumniOf: "JLN Medical College, Ajmer",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${manrope.variable} ${archivoBlack.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <CtaBand
          slogan="Orthopaedic surgery & joint care · Sector 26, Noida"
          title={
            <>
              Walk in with pain.
              <br />
              <span>Walk out with a plan.</span>
            </>
          }
          subtitle="Eighteen years of orthopaedic practice and one approach: listen carefully, explain plainly, and treat only what needs treating. Consultations Monday to Saturday, 9:00 am – 10:00 pm, at Sector 26, Noida."
          callToAction={{
            text: "Book an appointment",
            href: "https://noidaorthopedicclinic.com/booking.php",
          }}
          backgroundImage="/images/stock/consult-laptop.jpg"
          contactInfo={{
            website: "noidaorthopedicclinic.com",
            phone: clinic.phone,
            address: "Ground Floor, B2, Sector 26, Noida",
          }}
        />
        <FooterHalftone />
        <ScrollReveal />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
