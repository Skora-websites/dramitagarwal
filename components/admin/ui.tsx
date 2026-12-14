"use client";

/**
 * Small client-side pieces shared by every admin screen. Kept in one file so the
 * panels stay readable: a submit button with a pending state, a form wrapper
 * that can confirm before submitting, a labelled field with a character
 * counter, a reusable <dialog> confirm, a tab strip and an image field.
 */

import Image from "next/image";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { uploadImageAction, type ActionState } from "@/lib/admin/actions";

export const EMPTY: ActionState = { ok: false, message: "" };

/* -------------------------------------------------------------------------- */
/*                                   buttons                                  */
/* -------------------------------------------------------------------------- */

export function SubmitButton({
  children,
  pendingLabel,
  variant = "primary",
  small = false,
  disabled = false,
  name,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  variant?: "primary" | "ghost" | "danger";
  small?: boolean;
  disabled?: boolean;
  name?: string;
}) {
  const { pending } = useFormStatus();
  const className = [
    "admin-btn",
    variant === "ghost" ? "admin-btn--ghost" : "",
    variant === "danger" ? "admin-btn--danger" : "",
    small ? "admin-btn--sm" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="submit"
      name={name}
      className={className}
      disabled={pending || disabled}
      aria-disabled={pending || disabled}
    >
      {pending ? (pendingLabel ?? "Saving…") : children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  feedback                                  */
/* -------------------------------------------------------------------------- */

export function Feedback({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <p
      className={`admin-banner ${state.ok ? "admin-banner--success" : "admin-banner--error"}`}
      role="status"
      aria-live="polite"
    >
      {state.message}
    </p>
  );
}

/**
 * Put the caret on the first field the server rejected, and give the message
 * something to point at.
 *
 * The panel's forms are long; without this a rejected save scrolls the user back
 * to a field they cannot see and leaves them reading a banner at the top.
 */
export function useFocusFirstError(state: ActionState) {
  useEffect(() => {
    if (state.ok || !state.fieldErrors) return;
    const first = Object.keys(state.fieldErrors)[0];
    if (!first) return;
    const field = document.querySelector<HTMLElement>(`[name="${first}"]`);
    if (!field) return;
    field.setAttribute("aria-invalid", "true");
    field.focus({ preventScroll: false });
  }, [state]);
}

/* -------------------------------------------------------------------------- */
/*                                   fields                                   */
/* -------------------------------------------------------------------------- */

export function CharField({
  name,
  label,
  hint,
  defaultValue,
  max,
  multiline = false,
  rows = 3,
  placeholder,
  error,
  required = false,
  type = "text",
  counterTarget,
  onChange,
  value,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  max?: number;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  error?: string;
  required?: boolean;
  type?: string;
  /** Soft target: the counter turns red past it, but nothing is blocked. */
  counterTarget?: number;
  onChange?: (value: string) => void;
  value?: string;
}) {
  const [length, setLength] = useState((value ?? defaultValue ?? "").length);
  // A server error describes the value that was submitted. Once the user edits
  // the field that message is stale, so it is hidden until the next save — this
  // is the "clear the error when it is genuinely corrected" half that a
  // server-only message cannot do on its own.
  const [edited, setEdited] = useState(false);
  useEffect(() => setEdited(false), [error]);
  const shownError = edited ? undefined : error;

  const id = `field-${name}`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? `${id}-hint` : null, shownError ? errorId : null]
    .filter(Boolean)
    .join(" ");
  const target = counterTarget ?? max;

  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>
        <span>
          {label}
          {required ? " *" : ""}
        </span>
        {target ? (
          <span
            className={`admin-counter${length > target ? " admin-counter--over" : ""}`}
            data-over={length > target ? "true" : "false"}
          >
            {length}/{target}
          </span>
        ) : null}
      </label>

      {multiline ? (
        <textarea
          id={id}
          name={name}
          rows={rows}
          className="admin-textarea"
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          aria-invalid={shownError ? "true" : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => {
            setLength(event.target.value.length);
            setEdited(true);
            onChange?.(event.target.value);
          }}
          value={value}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          className="admin-input"
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          aria-invalid={shownError ? "true" : undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => {
            setLength(event.target.value.length);
            setEdited(true);
            onChange?.(event.target.value);
          }}
          value={value}
        />
      )}

      {hint ? (
        <span className="admin-hint" id={describedBy}>
          {hint}
        </span>
      ) : null}
      {shownError ? (
        <span className="admin-error" id={errorId} role="alert">
          {shownError}
        </span>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                            confirm-before-action                           */
/* -------------------------------------------------------------------------- */

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="admin-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClose={onCancel}
    >
      <h2 id={titleId}>{title}</h2>
      <p>{body}</p>
      <div className="admin-dialog-actions">
        <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className={`admin-btn${danger ? " admin-btn--danger" : ""}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

/**
 * A single-button form for one server action, optionally with a confirm step.
 * Mirrors the action's message inline so every mutation reports what happened.
 */
export function ActionForm({
  action,
  fields,
  label,
  variant = "ghost",
  small = true,
  confirm,
  pendingLabel,
  className,
  onDone,
}: {
  action: (prev: ActionState, data: FormData) => Promise<ActionState>;
  fields: Record<string, string>;
  label: string;
  variant?: "primary" | "ghost" | "danger";
  small?: boolean;
  confirm?: { title: string; body: string; confirmLabel: string };
  pendingLabel?: string;
  className?: string;
  onDone?: (state: ActionState) => void;
}) {
  const [state, formAction] = useActionState(action, EMPTY);
  const [asking, setAsking] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const feedbackId = useId();

  useEffect(() => {
    if (!state.message) return;
    onDone?.(state);
  }, [state, onDone]);

  const form = (
    <form ref={formRef} action={formAction} className={className}>
      {Object.entries(fields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      {confirm ? (
        <button
          type="button"
          className={[
            "admin-btn",
            variant === "ghost" ? "admin-btn--ghost" : "",
            variant === "danger" ? "admin-btn--danger" : "",
            small ? "admin-btn--sm" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={() => setAsking(true)}
        >
          {label}
        </button>
      ) : (
        <SubmitButton variant={variant} small={small} pendingLabel={pendingLabel}>
          {label}
        </SubmitButton>
      )}
      {state.message && !state.ok ? (
        <p className="admin-error" id={feedbackId} role="status">
          {state.message}
        </p>
      ) : null}
      {confirm ? (
        <ConfirmDialog
          open={asking}
          title={confirm.title}
          body={confirm.body}
          confirmLabel={confirm.confirmLabel}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            formRef.current?.requestSubmit();
          }}
        />
      ) : null}
    </form>
  );

  return form;
}

/* -------------------------------------------------------------------------- */
/*                                   tabs                                     */
/* -------------------------------------------------------------------------- */

export function Tabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="admin-tabs" role="tablist" aria-label="Editor sections">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={active === tab.id}
          aria-controls={`panel-${tab.id}`}
          className="admin-tab"
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                image field                                 */
/* -------------------------------------------------------------------------- */

export function ImageField({
  name,
  label,
  images,
  defaultValue = "",
  hint,
  error,
}: {
  name: string;
  label: string;
  images: string[];
  defaultValue?: string;
  hint?: string;
  error?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [picking, setPicking] = useState(false);
  // Called directly rather than through a nested <form>: the editor puts this
  // field inside its own form, and a form inside a form is invalid HTML that
  // browsers handle unpredictably (the upload simply never reached the server).
  const [uploadState, setUploadState] = useState<ActionState>(EMPTY);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [options, setOptions] = useState(images);
  // A path can point at a file that is not there (deleted upload, typo, a
  // library image removed from the repo). Say so instead of showing a broken
  // box the editor has to guess about.
  const [broken, setBroken] = useState(false);
  const id = `image-${name}`;

  useEffect(() => setBroken(false), [value]);

  useEffect(() => {
    if (uploadState.ok && uploadState.value) {
      setValue(uploadState.value);
      setOptions((current) =>
        current.includes(uploadState.value!) ? current : [uploadState.value!, ...current],
      );
    }
  }, [uploadState]);

  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setUploadState({ ok: false, message: "Choose a file to upload." });
      return;
    }
    const data = new FormData();
    data.set("file", file);
    setUploading(true);
    try {
      const result = await uploadImageAction(EMPTY, data);
      setUploadState(result);
    } catch {
      setUploadState({ ok: false, message: "The upload failed. Try again." });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="admin-field">
      <label className="admin-label" htmlFor={id}>
        <span>{label}</span>
      </label>

      <div className="admin-image-field">
        <div className="admin-image-preview" aria-hidden={!value}>
          {value && !broken ? (
            <Image
              src={value}
              alt=""
              fill
              sizes="108px"
              style={{ objectFit: "cover" }}
              onError={() => setBroken(true)}
            />
          ) : (
            <span className="admin-image-preview--empty">
              {broken ? "Image not found" : "No image"}
            </span>
          )}
        </div>

        <div className="admin-image-controls">
          <input
            id={id}
            type="text"
            name={name}
            className="admin-input"
            value={value}
            placeholder="/images/…"
            aria-invalid={error ? "true" : undefined}
            onChange={(event) => setValue(event.target.value)}
          />

          <div className="admin-image-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setPicking((open) => !open)}
              aria-expanded={picking}
            >
              {picking ? "Close library" : "Choose from library"}
            </button>
            {value ? (
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm"
                onClick={() => setValue("")}
              >
                Clear
              </button>
            ) : null}
          </div>

          {picking ? (
            <div className="admin-picker">
              <div className="admin-image-actions">
                <input
                  ref={fileRef}
                  className="admin-file-input"
                  type="file"
                  name="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  aria-label="Upload a new image"
                />
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost admin-btn--sm"
                  onClick={upload}
                  disabled={uploading}
                >
                  {uploading ? "Uploading…" : "Upload"}
                </button>
              </div>
              {uploadState.message ? (
                <p
                  className={`admin-hint${uploadState.ok ? "" : " admin-error"}`}
                  role={uploadState.ok ? "status" : "alert"}
                  aria-live={uploadState.ok ? "polite" : "assertive"}
                >
                  {uploadState.message}
                </p>
              ) : null}

              <div className="admin-picker-grid" role="group" aria-label="Image library">
                {options.map((src) => (
                  <button
                    key={src}
                    type="button"
                    className="admin-picker-item"
                    aria-pressed={value === src}
                    aria-label={src}
                    onClick={() => {
                      setValue(src);
                      setPicking(false);
                    }}
                  >
                    <Image src={src} alt="" width={120} height={90} sizes="80px" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {broken ? (
        <span className="admin-error" role="alert">
          That image file could not be found. Upload it or pick another.
        </span>
      ) : null}
      {hint ? <span className="admin-hint">{hint}</span> : null}
      {error ? <span className="admin-error">{error}</span> : null}
    </div>
  );
}
