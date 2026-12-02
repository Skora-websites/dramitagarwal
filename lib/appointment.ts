/**
 * Opening the appointment overlay from anywhere.
 *
 * The booking form is one dialog mounted once in the root layout. Anything that
 * wants to open it dispatches this event instead of importing the dialog and
 * carrying its own `isOpen` state — the hero, the nav, the closing CTA band, the
 * article CTA and the service cards all end up in the same form, so a change to
 * the form cannot leave one of them stale.
 */
export const APPOINTMENT_EVENT = "clinic:book";

/** Call from a client click handler. No-op during SSR. */
export function openAppointment() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(APPOINTMENT_EVENT));
}
