"use client";

import { useCallback, useEffect, useState } from "react";

import AppointmentModal from "@/components/AppointmentModal";
import { APPOINTMENT_EVENT } from "@/lib/appointment";

/**
 * The single appointment overlay for the whole site.
 *
 * Mounted once in the root layout so every "Book Appointment" control — hero,
 * navbar, service cards, article CTA, closing band, footer — opens the same
 * dialog with the same state, instead of each page keeping its own copy.
 */
export default function AppointmentModalHost() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const openFromEvent = () => setOpen(true);
    window.addEventListener(APPOINTMENT_EVENT, openFromEvent);
    return () => window.removeEventListener(APPOINTMENT_EVENT, openFromEvent);
  }, []);

  return <AppointmentModal isOpen={open} onClose={close} />;
}
