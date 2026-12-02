"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

import { clinic } from "@/lib/content";
import { openAppointment } from "@/lib/appointment";

type BookLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  children: ReactNode;
  /** Runs before the overlay opens — e.g. closing the mobile menu. */
  onBeforeOpen?: () => void;
};

/**
 * A booking call-to-action that keeps the markup and styling of a link, but
 * opens the appointment overlay instead of navigating.
 *
 * `href` is the clinic's phone number on purpose: with JavaScript disabled, or
 * on a modified click (new tab, middle click), the visitor still reaches the
 * clinic. There is no separate booking page to fall back to.
 */
export function BookLink({ children, onBeforeOpen, onClick, ...rest }: BookLinkProps) {
  return (
    <a
      {...rest}
      href={clinic.phoneHref}
      onClick={(event) => {
        onClick?.(event);
        // Leave genuine "open in a new tab" gestures to the browser.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
          return;
        }
        event.preventDefault();
        onBeforeOpen?.();
        openAppointment();
      }}
    >
      {children}
    </a>
  );
}
