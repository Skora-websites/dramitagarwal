import type { Metadata, Viewport } from "next";
import { Archivo_Black } from "next/font/google";
import Appointments from "@/components/AppointmentModalHost";
import Navbar from "@/components/Navbar";
import FooterHalftone from "@/components/FooterHalftone";
import { CtaBand } from "@/components/ui/cta-band";
import KineticText from "@/components/ui/kinetic-text";
import ScrollReveal from "@/components/ScrollReveal";
import { clinic } from "@/lib/content";
import { getSettings } from "@/lib/admin/store";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import "./arden.css";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo",
  display: "swap",
});

const title = "Dr. Amit Aggrawal | Sports Injury Surgeon, Noida";
const description =
  "Dr. Amit Aggrawal — M.B.B.S, M.S (Orthopaedic Surgeon). ACL, knee, shoulder and sports injury specialist with 18+ years of experience at Sports Wala Doctor, Sector 26, Noida.";

/**
 * Search Console's HTML-tag verification, when the clinic has entered a token in
 * the panel. The root layout is part of every prerendered page, so the token is
 * read at build time: changing it needs a redeploy, which is what a verification
 * token normally expects anyway.
 */
function verification(): Metadata["verification"] | undefined {
  try {
    const token = getSettings().integrations.searchConsoleToken.trim();
    return token ? { google: token } : undefined;
  } catch {
    return undefined;
  }
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: verification(),
  title,
  description,
  applicationName: clinic.name,
  keywords: [
    "sports injury doctor Noida",
    "ACL surgery Noida",
    "knee ligament surgeon Noida",
    "shoulder and rotator cuff surgeon Noida",
    "sports orthopaedic Noida",
    "Dr Amit Aggrawal",
    "Sports Wala Doctor",
  ],
  // No site-wide canonical: every public page names its own, and inheriting
  // "/" made the 404 page and the admin screens claim to be the home page.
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
  // Only the invariants live here. Title, description, URL and image belong to
  // the page, because a child's `openGraph` replaces this object rather than
  // merging into it — setting them here made /privacy and /terms advertise the
  // home page.
  openGraph: {
    type: "website",
    siteName: clinic.name,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a2540",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": ["Physician", "MedicalClinic"],
  "@id": `${SITE_URL}/#clinic`,
  name: clinic.name,
  alternateName: "Dr. Amit Aggrawal — Sports Injury Surgeon, Noida",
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
    jobTitle: "Sports Injury Orthopaedic Surgeon",
    medicalSpecialty: "Orthopedic",
    alumniOf: "JLN Medical College, Ajmer",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Contact details and social links live in the panel; the footer prints them.
  const settings = getSettings();

  return (
    <html lang="en-IN" className={archivoBlack.variable}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar />
        <main id="main">{children}</main>
        <CtaBand
          slogan="Sports injury & return-to-play care · Sector 26, Noida"
          title={
            <>
              <KineticText text="Stopped by an injury." mode="cinema" />
              <br />
              <span>
                <KineticText text="Back in the game." mode="cinema" />
              </span>
            </>
          }
          subtitle="Eighteen years of orthopaedic practice and one approach: find the injury, explain it plainly, and rebuild you for your sport. Consultations Monday to Saturday, 9:00 am – 10:00 pm, at Sector 26, Noida."
          callToAction={{
            text: "Book an appointment",
            book: true,
          }}
          backgroundImage="/images/stock/consult-laptop.jpg"
          contactInfo={{
            website: "sportswaladoctor.com",
            phone: clinic.phone,
            address: "Ground Floor, B2, Sector 26, Noida",
          }}
        />
        <FooterHalftone
          contact={settings.contact}
          socials={settings.socials}
          whatsapp={settings.integrations.whatsappNumber}
          siteName={settings.siteName}
        />
        <ScrollReveal />
        <Appointments />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
