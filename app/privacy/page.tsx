import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import KineticText from "@/components/ui/kinetic-text";
import { clinic } from "@/lib/content";
import { SHARE_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy notice | Dr. Amit Aggrawal, Sports Wala Doctor",
  description:
    "What this website does with your information: no analytics, no advertising cookies, an appointment form that only opens WhatsApp, and how to ask for access, correction or deletion.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/privacy",
    title: "Privacy notice | Dr. Amit Aggrawal, Sports Wala Doctor",
    description:
      "What this website does with your information: no analytics, no advertising cookies, and how to ask for access, correction or deletion.",
    images: [{ ...SHARE_IMAGE }],
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE.url],
  },
};

const UPDATED = "14 December 2026";

/** One prefilled request per right, so the email arrives already labelled. */
function requestHref(subject: string) {
  const body =
    "Please include: your full name, the phone number you used, and what you would like us to do. " +
    "We may ask one or two questions to confirm the request is yours.";
  return `mailto:${clinic.email}?subject=${encodeURIComponent(
    `Data request — ${subject}`,
  )}&body=${encodeURIComponent(body)}`;
}

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy notice"
      standfirst="What this website does with your information — written to describe what the site actually does, not what such notices usually claim."
      updated={UPDATED}
    >
      <h2><KineticText text="Who is responsible" mode="cinema" /></h2>
      <p>
        This website belongs to <strong>{clinic.name}</strong>, the practice of{" "}
        {clinic.doctor} ({clinic.credentials}), at {clinic.address}. The clinic
        decides how information collected through this site is used, and is the
        point of contact for any question in this notice.
      </p>
      <p>
        The legal name of the business entity that operates the clinic, and the
        name of its designated data protection contact, are being confirmed by the
        clinic. Until that is published, use the contact details at the end of
        this page — they reach the person who handles these requests.
      </p>

      <h2><KineticText text="The short version" mode="cinema" /></h2>
      <ul>
        <li>
          This site has <strong>no analytics, no advertising and no tracking</strong>{" "}
          scripts, and sets <strong>no cookies</strong> for visitors.
        </li>
        <li>
          The appointment form does <strong>not</strong> send anything to this
          server. It prepares a message and opens <strong>WhatsApp</strong>; the
          details reach the clinic only if you press send there.
        </li>
        <li>
          Once you send that message, {clinic.name} uses it to arrange and answer
          your appointment, and for nothing else.
        </li>
      </ul>

      <h2><KineticText text="What happens when you use the appointment form" mode="cinema" /></h2>
      <p>
        The form asks for a name, a mobile number and, optionally, the concern,
        a preferred date and time, and a short note about your symptoms. When you
        submit it, the site composes a text message and opens WhatsApp with that
        message ready to send.
      </p>
      <table>
        <caption>What the appointment request contains, and why</caption>
        <thead>
          <tr>
            <th scope="col">Information</th>
            <th scope="col">Why it is needed</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Patient name</td>
            <td>So the clinic knows who the appointment is for.</td>
          </tr>
          <tr>
            <td>Mobile number</td>
            <td>The only way the clinic confirms or changes a slot.</td>
          </tr>
          <tr>
            <td>Sport or injury, preferred date and slot, short note (all optional)</td>
            <td>
              To offer a suitable time and to know whether the request is urgent.
              The note may describe a health condition, so treat it as sensitive.
            </td>
          </tr>
        </tbody>
      </table>
      <div className="legal-callout">
        <p>
          <strong>Nothing is transmitted when you press the form&rsquo;s button.</strong>{" "}
          Your browser builds the message, and you see it in WhatsApp before it is
          sent. If you close WhatsApp without sending, no one at the clinic
          receives anything.
        </p>
      </div>
      <p>
        If you do send it, WhatsApp (a service of Meta) delivers the message to
        the clinic&rsquo;s WhatsApp account. From that point the clinic holds your
        name, your number and whatever you wrote. It is used to respond to your
        enquiry, to book or reschedule an appointment, and to keep a record of
        your care if you become a patient.
      </p>
      <p>
        WhatsApp is a separate service with its own privacy terms. Messages sent
        through it are stored on Meta&rsquo;s systems as well as the clinic&rsquo;s
        devices, and Meta may process them outside India. If you would rather not
        use WhatsApp, call{" "}
        <a href={clinic.phoneHref}>{clinic.phone}</a> instead — the clinic&rsquo;s
        phone line works exactly as well for booking.
      </p>

      <h2><KineticText text="What the site collects on its own" mode="cinema" /></h2>
      <table>
        <caption>Technical information recorded by the web server</caption>
        <thead>
          <tr>
            <th scope="col">Information</th>
            <th scope="col">Why</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>IP address, requested page, time, browser identification</td>
            <td>
              Serving the page, keeping the site available, and investigating
              abuse or errors. These are ordinary server logs, not a profile of
              your browsing.
            </td>
          </tr>
          <tr>
            <td>Appointment form contents</td>
            <td>
              <strong>Not collected.</strong> They exist only in your browser
              until you send them from WhatsApp.
            </td>
          </tr>
          <tr>
            <td>Analytics, advertising or profiling identifiers</td>
            <td>
              <strong>Not collected.</strong> No analytics or advertising service
              is installed on this site.
            </td>
          </tr>
          <tr>
            <td>Staff sign-in records</td>
            <td>
              Name, email, IP address and browser identification of the device
              used to sign in to the content panel. Kept so a clinic account can be
              recognised and misuse investigated, and removed when the session
              ends or after seven days, whichever is sooner.
            </td>
          </tr>
        </tbody>
      </table>

      <h2><KineticText text="Videos on this page" mode="cinema" /></h2>
      <p>
        The clinic&rsquo;s videos are hosted on YouTube. Nothing is loaded from
        YouTube until you press play: until then you see a still picture from this
        site. When you press play, the video opens in YouTube&rsquo;s
        privacy-enhanced player at <code>youtube-nocookie.com</code>. At that
        point Google receives your IP address, your browser identification and the
        fact that you watched this page&rsquo;s video, and its own privacy terms
        apply. Nothing is sent if you never press play.
      </p>
      <p>
        Server logs are kept only as long as they are useful for security and
        fault-finding, and are then deleted or overwritten. The web host that
        stores them is listed under &ldquo;Who else is involved&rdquo; below.
      </p>

      <h2><KineticText text="Cookies and local storage" mode="cinema" /></h2>
      <p>
        Visitors to the public site receive no cookies and the site writes nothing
        to your browser&rsquo;s local storage. There is nothing to consent to and
        no cookie banner, because there is nothing to turn on or off.
      </p>
      <p>
        One cookie exists for clinic staff only. Signing in at <code>/admin</code>{" "}
        sets <code>noc_admin_session</code>, an <code>httpOnly</code>,{" "}
        <code>SameSite=Lax</code> cookie (marked <code>Secure</code> in
        production) that expires after seven days. It contains a signed session
        identifier, not personal details, and exists so the content panel cannot be
        opened by someone who is not authorised. It is not used for advertising or
        analytics.
      </p>

      <h2><KineticText text="Why the clinic is allowed to use this information" mode="cinema" /></h2>
      <p>
        Under India&rsquo;s Digital Personal Data Protection Act, 2023, the clinic
        relies on:
      </p>
      <ul>
        <li>
          <strong>Your consent</strong>, given by choosing to send your details
          through WhatsApp, for handling your appointment enquiry.
        </li>
        <li>
          <strong>Legitimate uses</strong> recognised by the Act for keeping the
          site secure and available, and for meeting the clinic&rsquo;s legal and
          medical-record obligations when you become a patient.
        </li>
      </ul>
      <p>
        The clinic does not use your information for marketing, does not sell it,
        and does not build profiles from it.
      </p>

      <h2><KineticText text="Who else is involved" mode="cinema" /></h2>
      <ul>
        <li>
          <strong>WhatsApp / Meta</strong> — carries the appointment message you
          choose to send, and stores it on its own systems.
        </li>
        <li>
          <strong>The clinic&rsquo;s hosting provider</strong> — runs the web
          server that answers your request and keeps the logs described above. The
          provider&rsquo;s name and data-processing terms are being added to this
          notice by the clinic.
        </li>
        <li>
          <strong>Google Maps, Facebook, Instagram and YouTube</strong> — only if
          you follow a link to them. Nothing from those services is embedded here,
          so they receive nothing unless you click.
        </li>
      </ul>
      <p>
        There are no payment processors on this site: no payment is taken online.
      </p>

      <h2><KineticText text="How long information is kept" mode="cinema" /></h2>
      <ul>
        <li>
          <strong>Appointment messages</strong> are kept while your enquiry or
          treatment is active, and are deleted once they are no longer needed for
          that purpose.
        </li>
        <li>
          <strong>Patient records</strong>, where you become a patient, are kept
          for the period required of medical records in India.
        </li>
        <li>
          <strong>Server logs</strong> are kept briefly for security and
          fault-finding.
        </li>
        <li>
          <strong>Staff sign-in sessions</strong> expire after seven days; the
          panel keeps the last 40 administrative actions as an accountability
          trail.
        </li>
      </ul>

      <h2><KineticText text="Consent, and how to withdraw it" mode="cinema" /></h2>
      <p>
        The clinic handles an appointment message because you chose to send it.
        That choice is the permission, and it covers arranging and answering your
        appointment — nothing else. Sending the form does <strong>not</strong>{" "}
        sign you up for marketing. This site has no newsletter, no SMS list and no
        advertising, so there is nothing promotional to opt out of.
      </p>
      <p>
        You can withdraw permission at any time. The simplest way is to say so in
        the WhatsApp thread, on the phone, or by email. Withdrawing stops further
        contact from the clinic about that enquiry; the clinic will then delete
        what it no longer needs. Records it is required to keep — for example a
        medical record once you are a patient — are kept for the period the law
        requires, and you will be told when that applies.
      </p>

      <h2><KineticText text="Your rights" mode="cinema" /></h2>
      <p>
        You can ask the clinic to tell you what it holds about you, to correct
        anything wrong, to erase information it no longer needs, and to stop using
        your information for a purpose you no longer want. These requests start
        with a message — email about any of them with the buttons below.
      </p>
      <ul className="legal-request-list">
        <li>
          <a href={requestHref("access my information")}>
            Ask what you hold about me
          </a>
        </li>
        <li>
          <a href={requestHref("correct my information")}>Correct my details</a>
        </li>
        <li>
          <a href={requestHref("erase my information")}>Delete my information</a>
        </li>
        <li>
          <a href={requestHref("withdraw consent")}>Withdraw permission</a>
        </li>
      </ul>
      <p>
        Requests are handled by the contact at the end of this page. Because
        health information is sensitive, the clinic may ask a question or two to
        confirm that the request is really yours before disclosing or deleting
        anything. A request is answered as soon as the clinic can, and within any
        period the law requires. If a request cannot be met — for example, where
        the clinic is required to keep a medical record — you will be told which
        obligation applies.
      </p>
      <p>
        If you are not satisfied with the clinic&rsquo;s response, you may complain
        to the <strong>Data Protection Board of India</strong>, the authority
        created by the Digital Personal Data Protection Act, 2023. The clinic will
        give you the details it holds that are needed for that complaint.
      </p>

      <h2><KineticText text="Children" mode="cinema" /></h2>
      <p>
        This site is written for adults. Under the Digital Personal Data
        Protection Act, 2023 a person under 18 is a child, and their information
        needs a parent or guardian&rsquo;s consent. Appointments for a child must
        be booked by a parent or legal guardian, who sends the enquiry and is
        treated as the person responsible for that information. The site does not
        ask a child to send details directly, and it does not profile anyone for
        advertising.
      </p>

      <h2><KineticText text="How the information is protected" mode="cinema" /></h2>
      <p>
        The site is served over HTTPS. Staff accounts are password-protected with
        salted <code>scrypt</code> hashes, sessions are signed and checked on the
        server for every page and every change, and the content panel refuses
        requests that are not signed in. Access to the clinic&rsquo;s WhatsApp
        account and panel is limited to clinic staff.
      </p>

      <h2><KineticText text="Changes to this notice" mode="cinema" /></h2>
      <p>
        If the site starts doing something new with information — analytics, an
        online payment step, an email newsletter — this notice must be updated
        before that feature goes live, and the date at the top of the page changed
        with it.
      </p>
    </LegalPage>
  );
}
