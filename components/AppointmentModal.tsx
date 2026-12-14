"use client";

import { useEffect, useRef, useState } from "react";
import { clinic } from "@/lib/content";

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PHONE_HINT = "Please enter a valid mobile number — 8 to 15 digits, with the country code if outside India.";

interface Errors {
  name?: string;
  phone?: string;
  date?: string;
}

/**
 * Validate what a human actually types, not what a regex wishes for: spaces,
 * dashes, brackets and a leading + are all normal in a phone number.
 */
function validate(values: { name: string; phone: string; date: string }): Errors {
  const errors: Errors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Enter the patient's name.";
  else if (name.length < 2) errors.name = "Enter the patient's full name.";
  else if (name.length > 80) errors.name = "Please shorten the name to 80 characters or fewer.";

  const digits = values.phone.replace(/[^\d]/g, "");
  const allowed = /^[\d\s+()\-.]*$/.test(values.phone.trim());
  if (!values.phone.trim()) errors.phone = "Enter a mobile number so the clinic can confirm the slot.";
  else if (!allowed) errors.phone = "Use digits only, with an optional + and spaces.";
  else if (digits.length < 8 || digits.length > 15) errors.phone = PHONE_HINT;

  if (values.date) {
    // A date input gives YYYY-MM-DD; compare as dates, not as strings.
    const picked = new Date(`${values.date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(picked.getTime())) errors.date = "Enter a valid date.";
    else if (picked < today) errors.date = "Choose today or a later date — past dates cannot be booked.";
  }

  return errors;
}

export default function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("Morning (10:00 AM – 1:00 PM)");
  const [specialty, setSpecialty] = useState("ACL / Knee Ligament Injury");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  // Set when the browser refuses the new tab (pop-up blocker, in-app browser).
  // Without this the patient fills the form and nothing happens at all.
  const [handoffFailed, setHandoffFailed] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  // Lock body scroll and handle ESC key
  useEffect(() => {
    if (!isOpen) return;

    document.body.classList.add("is-locked");
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("is-locked");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  // A reopened dialog starts clean; a half-filled one stays half filled.
  useEffect(() => {
    if (!isOpen) setHandoffFailed(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const buildWhatsAppUrl = () => {
    const formattedMessage = [
      `*Appointment Request — Sports Wala Doctor*`,
      `*Doctor:* Dr. Amit Aggrawal (Sports Injury Orthopaedic Surgeon)`,
      ``,
      `• *Patient Name:* ${name.trim()}`,
      `• *Contact Number:* ${phone.trim()}`,
      `• *Sport / Injury:* ${specialty}`,
      `• *Preferred Date:* ${date || "Next Available"}`,
      `• *Preferred Slot:* ${slot}`,
      notes.trim() ? `• *Medical Note:* ${notes.trim()}` : "",
      ``,
      `Please confirm slot availability. Thank you!`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(formattedMessage)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const found = validate({ name, phone, date });
    setErrors(found);
    setHandoffFailed(null);

    const firstBad = (["name", "phone", "date"] as const).find((key) => found[key]);
    if (firstBad) {
      const ref =
        firstBad === "name" ? nameRef : firstBad === "phone" ? phoneRef : dateRef;
      ref.current?.focus();
      return;
    }

    const url = buildWhatsAppUrl();
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      // Keep the dialog and the data; give them a link that always works.
      setHandoffFailed(url);
      return;
    }
    onClose();
  };

  const fieldError = (key: keyof Errors, inputId: string) =>
    errors[key] ? (
      <span className="modal-field-error" id={`${inputId}-error`} role="alert">
        {errors[key]}
      </span>
    ) : null;

  const describedBy = (key: keyof Errors, inputId: string) =>
    errors[key] ? `${inputId}-error` : undefined;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appointment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog">
        <button
          type="button"
          className="modal-close"
          aria-label="Close modal"
          onClick={onClose}
        >
          ✕
        </button>

        <div className="modal-head">
          <div className="modal-badge">Direct WhatsApp Booking</div>
          <h2 id="appointment-modal-title" className="modal-title">
            Book an Appointment
          </h2>
          <p className="modal-subtitle">
            Fill in your details below. You will be redirected to WhatsApp with your pre-filled appointment message for direct confirmation with Dr. Amit Aggrawal&apos;s team.
          </p>
        </div>

        <form className="modal-form" onSubmit={handleSubmit} noValidate>
          {handoffFailed ? (
            <p className="modal-banner modal-banner--error" role="alert">
              Your browser blocked the WhatsApp window. Nothing was sent yet —{" "}
              <a href={handoffFailed} target="_blank" rel="noopener noreferrer">
                open WhatsApp with your request
              </a>{" "}
              to finish booking.
            </p>
          ) : null}

          <div className="modal-form-grid">
            <div className="modal-field">
              <label htmlFor="modal-patient-name">Patient Full Name *</label>
              <input
                id="modal-patient-name"
                ref={nameRef}
                type="text"
                required
                maxLength={80}
                placeholder="e.g. Rahul Sharma"
                value={name}
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={describedBy("name", "modal-patient-name")}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
              {fieldError("name", "modal-patient-name")}
            </div>

            <div className="modal-field">
              <label htmlFor="modal-phone">Mobile / WhatsApp Number *</label>
              <input
                id="modal-phone"
                ref={phoneRef}
                type="tel"
                inputMode="tel"
                required
                maxLength={24}
                placeholder="e.g. +91 98765 43210"
                value={phone}
                aria-invalid={errors.phone ? "true" : undefined}
                aria-describedby={describedBy("phone", "modal-phone")}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
              />
              {fieldError("phone", "modal-phone")}
            </div>

            <div className="modal-field">
              <label htmlFor="modal-specialty">Sport / Injury</label>
              <select
                id="modal-specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                <option value="ACL / Knee Ligament Injury">ACL / Knee Ligament Injury</option>
                <option value="Meniscus or Cartilage Injury">Meniscus or Cartilage Injury</option>
                <option value="Shoulder / Rotator Cuff Injury">Shoulder / Rotator Cuff Injury</option>
                <option value="Ankle, Wrist or Fracture Injury">Ankle, Wrist or Fracture Injury</option>
                <option value="Return-to-Play Rehabilitation">Return-to-Play Rehabilitation</option>
                <option value="General Orthopaedic Consultation">General Orthopaedic Consultation</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="modal-date">Preferred Date</label>
              <input
                id="modal-date"
                ref={dateRef}
                type="date"
                value={date}
                aria-invalid={errors.date ? "true" : undefined}
                aria-describedby={describedBy("date", "modal-date")}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                }}
              />
              {fieldError("date", "modal-date")}
            </div>

            <div className="modal-field modal-field--full">
              <label htmlFor="modal-slot">Preferred Consultation Slot</label>
              <select
                id="modal-slot"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              >
                <option value="Morning (10:00 AM – 1:00 PM)">Morning (10:00 AM – 1:00 PM)</option>
                <option value="Evening (5:30 PM – 8:30 PM)">Evening (5:30 PM – 8:30 PM)</option>
                <option value="Any Available Slot">Any Available Slot (Doctor&apos;s Recommendation)</option>
              </select>
            </div>

            <div className="modal-field modal-field--full">
              <label htmlFor="modal-notes">Symptoms or Prior Medical Notes (Optional)</label>
              <textarea
                id="modal-notes"
                rows={2}
                maxLength={500}
                placeholder="Your sport, the injury and how it happened. Add any X-ray or MRI reports..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              {notes.length > 400 ? (
                <span className="admin-hint">
                  {notes.length}/500 — shorter notes are easier for the clinic to read.
                </span>
              ) : null}
            </div>
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-modal-submit">
              <span className="wa-icon" aria-hidden="true">💬</span>
              Continue to WhatsApp Confirmation →
            </button>
          </div>

          <div className="modal-foot-alt">
            <span>Prefer to speak to the clinic?</span>{" "}
            <a href={clinic.phoneHref}>{clinic.phone}</a>
          </div>
        </form>
      </div>
    </div>
  );
}
