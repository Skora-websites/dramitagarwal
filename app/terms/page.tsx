import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import KineticText from "@/components/ui/kinetic-text";
import { clinic } from "@/lib/content";
import { SHARE_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of use | Dr. Amit Aggrawal, Sports Wala Doctor",
  description:
    "The terms that apply to this website: what it is, that articles are not medical advice, how appointment requests work, and the limits of the clinic's liability.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/terms",
    title: "Terms of use | Dr. Amit Aggrawal, Sports Wala Doctor",
    description:
      "The terms that apply to this website: what it is, that articles are not medical advice, how appointment requests work, and its limits of liability.",
    images: [{ ...SHARE_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
  },
};

const UPDATED = "2 December 2026";

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      standfirst="The rules for using this website. They cover the site itself — not the terms of your treatment, which are explained to you at the clinic."
      updated={UPDATED}
    >
      <h2><KineticText text="What this website is" mode="cinema" /></h2>
      <p>
        This site describes {clinic.name}, the practice of {clinic.doctor} (
        {clinic.credentials}), and publishes articles about sports injury care. It
        lets you prepare an appointment request, which is sent by WhatsApp, and it
        gives you the clinic&rsquo;s address, phone number and consultation hours.
      </p>
      <p>
        It is an information and contact site. It does not provide online
        consultations, diagnoses, prescriptions or medical records, and no payment
        is taken here.
      </p>

      <h2><KineticText text="Not medical advice" mode="cinema" /></h2>
      <div className="legal-callout">
        <p>
          <strong>
            The articles here are general information, not advice about your
            condition.
          </strong>{" "}
          They are no substitute for an examination by a qualified doctor who has
          seen you, your history and your scans. Do not use them to diagnose
          yourself, to delay care, or to start or stop treatment.
        </p>
      </div>
      <p>
        Reading this site does not create a doctor&ndash;patient relationship.
        That relationship begins when you are examined at the clinic.
      </p>
      <p>
        <strong>In an emergency</strong> — a serious injury, sudden severe pain,
        loss of feeling or movement, chest pain, or any situation you think is
        urgent — do not use this website or wait for a reply on WhatsApp. Call your
        local emergency number or go to the nearest hospital emergency department.
      </p>

      <h2><KineticText text="Appointment requests" mode="cinema" /></h2>
      <ul>
        <li>
          Sending the form is a <strong>request</strong>, not a confirmed
          appointment. Nothing is reserved until the clinic replies to confirm the
          date and time.
        </li>
        <li>
          The clinic may need to reschedule, and will tell you if that happens.
        </li>
        <li>
          Consultation fees, investigations and procedures are explained at the
          clinic; they are not charged through this site.
        </li>
        <li>
          Please give accurate details — a wrong or unusable phone number is the
          usual reason a request cannot be answered.
        </li>
      </ul>

      <h2><KineticText text="Using the site properly" mode="cinema" /></h2>
      <p>You agree not to:</p>
      <ul>
        <li>
          attempt to sign in to, probe or interfere with the site&rsquo;s staff
          area or its servers without authorisation;
        </li>
        <li>
          scrape the site, or send automated or bulk requests that burden it;
        </li>
        <li>
          upload or submit unlawful, misleading or harmful material through any
          form on the site;
        </li>
        <li>
          use the clinic&rsquo;s contact details for advertising, spam or
          harassment; or
        </li>
        <li>
          copy the site&rsquo;s content in a way that is not permitted below.
        </li>
      </ul>
      <p>
        Access may be blocked where use threatens the availability or security of
        the site.
      </p>

      <h2><KineticText text="Content and ownership" mode="cinema" /></h2>
      <p>
        The text, photographs, layout and design of this site belong to the clinic
        or are used with permission. The name and credentials of {clinic.doctor} and
        the clinic&rsquo;s name and logo may not be used in a way that suggests
        endorsement or affiliation that does not exist.
      </p>
      <p>
        You may read, print and share links to the articles for personal,
        non-commercial use, and quote short extracts with a link back to the page.
        Republishing whole articles, or using them commercially, needs written
        permission from the clinic.
      </p>

      <h2><KineticText text="Links to other services" mode="cinema" /></h2>
      <p>
        The site links to WhatsApp, Google Maps and social platforms. Those
        services are run by other companies under their own terms, and the clinic
        does not control them. See the{" "}
        <Link href="/privacy">privacy notice</Link> for what happens when you use
        them.
      </p>

      <h2><KineticText text="Availability and accuracy" mode="cinema" /></h2>
      <p>
        The clinic aims to keep the site accurate and available, but does not
        promise uninterrupted access or that every page is free of error. Pages
        may be changed or removed, consultation hours may change, and the site may
        be unavailable during maintenance. Where the site and a member of clinic
        staff disagree, what the clinic tells you in person or on the phone
        applies.
      </p>

      <h2><KineticText text="Limits of liability" mode="cinema" /></h2>
      <p>
        To the extent permitted by law, the clinic is not liable for indirect or
        consequential loss arising from use of this website or from reliance on its
        general information. Nothing in these terms limits liability that Indian
        law does not allow to be limited, including liability for medical
        negligence or for death or personal injury caused by negligence.
      </p>

      <h2><KineticText text="Privacy" mode="cinema" /></h2>
      <p>
        How information is handled is set out in the{" "}
        <Link href="/privacy">privacy notice</Link>, which forms part of these
        terms.
      </p>

      <h2><KineticText text="Governing law" mode="cinema" /></h2>
      <p>
        These terms are governed by the laws of India, and the courts at Gautam
        Buddh Nagar, Uttar Pradesh have jurisdiction over disputes about this
        website.
      </p>

      <h2><KineticText text="Changes to these terms" mode="cinema" /></h2>
      <p>
        These terms may be updated as the site changes; the date at the top of this
        page shows the current version. Continuing to use the site after a change
        means the updated terms apply.
      </p>
    </LegalPage>
  );
}
