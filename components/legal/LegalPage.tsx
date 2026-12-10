import Link from "next/link";
import type { ReactNode } from "react";
import KineticText from "@/components/ui/kinetic-text";
import { clinic } from "@/lib/content";
import "./legal.css";

/**
 * Shared shell for the two policy pages. They are ordinary public pages: same
 * navigation, same footer, same type ramp — a policy hidden behind its own
 * chrome is a policy nobody reads.
 */
export default function LegalPage({
  title,
  standfirst,
  updated,
  children,
}: {
  title: string;
  standfirst: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="main-wrapper">
      <div className="container">
        <div className="page-vertical-padding legal">
          <nav className="legal-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="is-current" aria-current="page">
              {title}
            </span>
          </nav>

          <header className="legal-head">
            <h1>{title}</h1>
            <p className="legal-standfirst">{standfirst}</p>
            <p className="legal-updated">Last updated: {updated}</p>
          </header>

          <div className="legal-body">{children}</div>

          <aside className="legal-contact" aria-labelledby="legal-contact-heading">
            <h2 id="legal-contact-heading">
              <KineticText text="Questions or requests" mode="cinema" />
            </h2>
            <p>
              Write to{" "}
              <a href={`mailto:${clinic.email}`}>{clinic.email}</a> or call{" "}
              <a href={clinic.phoneHref}>{clinic.phone}</a> during clinic hours (
              {clinic.hours}). The clinic is at {clinic.address}.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
