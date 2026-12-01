"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AppointmentModal from "@/components/AppointmentModal";

const MOBILE_BREAKPOINT = 900;

export default function Navbar() {
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isBlog = pathname.startsWith("/blog");

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("is-locked", open);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("is-locked");
    };
  }, [open]);

  /* Close the drawer if the viewport grows past the mobile breakpoint. */
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > MOBILE_BREAKPOINT) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <>
      <header className={`nav${stuck ? " is-stuck" : ""}${open ? " is-open" : ""}`}>
        <div className="nav-inner">
          {/* Brand Logo on Left */}
          <Link className="brand-logo" href="/" onClick={() => setOpen(false)}>
            <Image
              src="/images/logo.png"
              alt="Noida Orthopedic Clinic — Dr. Amit Aggrawal"
              width={260}
              height={52}
              priority
              className="brand-logo-img"
            />
          </Link>

          {/* Centered Primary Nav Items */}
          <nav className="nav-links" aria-label="Primary">
            <Link href="/" className={`nav-link${isHome ? " is-active" : ""}`}>
              Home
            </Link>
            <Link
              href="/blog"
              className={`nav-link${isBlog ? " is-active" : ""}`}
            >
              Blog
            </Link>
            <a
              href="https://noidaorthopedicclinic.com/booking.php"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-link nav-link--external"
            >
              Contact Us <span className="nav-arrow" aria-hidden="true">↗</span>
            </a>
          </nav>

          {/* Book Appointment CTA on Right */}
          <div className="nav-actions">
            <button
              type="button"
              className="nav-cta-btn"
              onClick={() => setModalOpen(true)}
            >
              Book Appointment <span className="nav-arrow" aria-hidden="true">↗</span>
            </button>

            <button
              className="nav-toggle"
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div className={`mobile-menu${open ? " is-open" : ""}`} id="mobile-menu">
          <ul className="mobile-links-list">
            <li>
              <Link
                className="mobile-link"
                href="/"
                onClick={() => setOpen(false)}
              >
                Home
                <span>01</span>
              </Link>
            </li>
            <li>
              <Link
                className="mobile-link"
                href="/blog"
                onClick={() => setOpen(false)}
              >
                Blog
                <span>02</span>
              </Link>
            </li>
            <li>
              <a
                className="mobile-link"
                href="https://noidaorthopedicclinic.com/booking.php"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
              >
                Contact Us ↗
                <span>03</span>
              </a>
            </li>
          </ul>

          <div className="mobile-foot">
            <button
              type="button"
              className="btn btn--gold mobile-cta-btn"
              onClick={() => {
                setOpen(false);
                setModalOpen(true);
              }}
            >
              Book an Appointment <span className="arrow">→</span>
            </button>
          </div>
        </div>
      </header>

      {/* WhatsApp Pre-filled Appointment Modal */}
      <AppointmentModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
