"use client";

import { useState, useEffect } from "react";
import { clinic } from "@/lib/content";

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AppointmentModal({ isOpen, onClose }: AppointmentModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("Morning (10:00 AM – 1:00 PM)");
  const [specialty, setSpecialty] = useState("Joint Replacement (Knee / Hip)");
  const [notes, setNotes] = useState("");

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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formattedMessage = [
      `*Appointment Request — Noida Orthopaedic Clinic*`,
      `*Doctor:* Dr. Amit Aggrawal (Senior Orthopaedic Surgeon)`,
      ``,
      `• *Patient Name:* ${name.trim()}`,
      `• *Contact Number:* ${phone.trim()}`,
      `• *Concern / Specialty:* ${specialty}`,
      `• *Preferred Date:* ${date || "Next Available"}`,
      `• *Preferred Slot:* ${slot}`,
      notes.trim() ? `• *Medical Note:* ${notes.trim()}` : "",
      ``,
      `Please confirm slot availability. Thank you!`,
    ]
      .filter(Boolean)
      .join("\n");

    const whatsappUrl = `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(formattedMessage)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    onClose();
  };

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

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="modal-form-grid">
            <div className="modal-field">
              <label htmlFor="modal-patient-name">Patient Full Name *</label>
              <input
                id="modal-patient-name"
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="modal-phone">Mobile / WhatsApp Number *</label>
              <input
                id="modal-phone"
                type="tel"
                required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="modal-specialty">Concern / Specialty</label>
              <select
                id="modal-specialty"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                <option value="Joint Replacement (Knee / Hip)">Joint Replacement (Knee / Hip)</option>
                <option value="Knee Pain & Arthroscopy">Knee Pain & Arthroscopy</option>
                <option value="Spine Surgery & Back Pain">Spine Surgery & Back Pain</option>
                <option value="Sports Injury & Ligament (ACL/PCL)">Sports Injury & Ligament (ACL/PCL)</option>
                <option value="Fracture & Complex Trauma">Fracture & Complex Trauma</option>
                <option value="General Orthopaedic Consultation">General Orthopaedic Consultation</option>
              </select>
            </div>

            <div className="modal-field">
              <label htmlFor="modal-date">Preferred Date</label>
              <input
                id="modal-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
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
                placeholder="Briefly describe pain duration, existing X-rays or MRI reports..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="submit" className="btn btn-modal-submit">
              <span className="wa-icon" aria-hidden="true">💬</span>
              Continue to WhatsApp Confirmation →
            </button>
          </div>

          <div className="modal-foot-alt">
            <span>Prefer online web booking?</span>{" "}
            <a
              href="https://noidaorthopedicclinic.com/booking.php"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Noida Orthopedic Clinic Portal ↗
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
