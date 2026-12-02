"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import {
  changePasswordAction,
  revokeOtherSessionsAction,
  revokeSessionAction,
  updateProfileAction,
  type ActionState,
} from "@/lib/admin/actions";
import {
  ActionForm,
  CharField,
  Feedback,
  SubmitButton,
  useFocusFirstError,
} from "@/components/admin/ui";
import type { AdminAccount, SessionRecord } from "@/lib/admin/types";

const EMPTY: ActionState = { ok: false, message: "" };

export function ProfileForm({ account }: { account: AdminAccount }) {
  const [state, formAction] = useActionState(updateProfileAction, EMPTY);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="admin-grid" noValidate>
      <Feedback state={state} />
      <div className="admin-grid admin-grid--two">
        <CharField
          name="name"
          label="Name"
          max={80}
          defaultValue={account.name}
          error={errors.name}
          required
        />
        <CharField
          name="email"
          label="Sign-in email"
          type="email"
          max={160}
          defaultValue={account.email}
          error={errors.email}
          required
        />
      </div>
      <div className="admin-btn-row">
        <SubmitButton pendingLabel="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, EMPTY);
  const errors = state.fieldErrors ?? {};
  const [hints, setHints] = useState<string[]>([]);
  const [localMismatch, setLocalMismatch] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useFocusFirstError(state);

  useEffect(() => {
    setHints([]);
    setLocalMismatch(false);
  }, [state]);

  // Catch the mismatch before the round trip; the server checks it again.
  const checkMatch = () => {
    const form = formRef.current;
    if (!form) return;
    const next = form.querySelector<HTMLInputElement>("#new-password")?.value ?? "";
    const confirm =
      form.querySelector<HTMLInputElement>("#confirm-password")?.value ?? "";
    const mismatch = confirm.length > 0 && next !== confirm;
    setLocalMismatch(mismatch);
    if (mismatch) {
      form.querySelector<HTMLInputElement>("#confirm-password")?.focus();
    }
  };

  const confirmError = localMismatch
    ? "Passwords do not match."
    : errors.confirmPassword;

  return (
    <form
      ref={formRef}
      action={formAction}
      className="admin-grid"
      noValidate
      onSubmit={(event) => {
        const form = event.currentTarget;
        const next = form.querySelector<HTMLInputElement>("#new-password")?.value ?? "";
        const confirm =
          form.querySelector<HTMLInputElement>("#confirm-password")?.value ?? "";
        if (next !== confirm) {
          event.preventDefault();
          setLocalMismatch(true);
          form.querySelector<HTMLInputElement>("#confirm-password")?.focus();
        }
      }}
    >
      <Feedback state={state} />

      <div className="admin-field">
        <label className="admin-label" htmlFor="current-password">
          <span>Current password</span>
        </label>
        <input
          id="current-password"
          name="currentPassword"
          type="password"
          className="admin-input"
          autoComplete="current-password"
          required
          aria-invalid={state.message.startsWith("Current password") ? "true" : undefined}
          aria-describedby={
            state.message.startsWith("Current password") ? "current-password-error" : undefined
          }
        />
        {state.message.startsWith("Current password") ? (
          <span className="admin-error" id="current-password-error" role="alert">
            {state.message}
          </span>
        ) : null}
      </div>

      <div className="admin-grid admin-grid--two">
        <div className="admin-field">
          <label className="admin-label" htmlFor="new-password">
            <span>New password</span>
          </label>
          <input
            id="new-password"
            name="newPassword"
            type="password"
            className="admin-input"
            autoComplete="new-password"
            minLength={10}
            required
            aria-invalid={hints.length > 0 ? "true" : undefined}
            aria-describedby="new-password-hint"
            onChange={(event) => {
              const value = event.target.value;
              const issues: string[] = [];
              if (value.length < 10) issues.push("at least 10 characters");
              if (!/[a-z]/.test(value)) issues.push("a lowercase letter");
              if (!/[A-Z]/.test(value)) issues.push("an uppercase letter");
              if (!/[0-9]/.test(value)) issues.push("a number");
              setHints(issues);
            }}
          />
          <span className="admin-hint" id="new-password-hint">
            {hints.length
              ? `Still needs ${hints.join(", ")}.`
              : "Use at least 10 characters with a lowercase letter, an uppercase letter and a number."}
          </span>
        </div>

        <div className="admin-field">
          <label className="admin-label" htmlFor="confirm-password">
            <span>Confirm new password</span>
          </label>
          <input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            className="admin-input"
            autoComplete="new-password"
            minLength={10}
            required
            aria-invalid={confirmError ? "true" : undefined}
            aria-describedby={confirmError ? "confirm-password-error" : undefined}
            onChange={() => setLocalMismatch(false)}
            onBlur={checkMatch}
          />
          {confirmError ? (
            <span className="admin-error" id="confirm-password-error" role="alert">
              {confirmError}
            </span>
          ) : null}
        </div>
      </div>

      <p className="admin-hint">
        Changing the password signs out every other session. This one stays.
      </p>

      <div className="admin-btn-row">
        <SubmitButton pendingLabel="Updating…">Change password</SubmitButton>
      </div>
    </form>
  );
}

export function SessionsList({
  sessions,
  currentId,
}: {
  sessions: (Omit<SessionRecord, "accountId"> & { current: boolean })[];
  currentId: string;
}) {
  return (
    <div className="admin-grid">
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Device</th>
              <th scope="col">IP</th>
              <th scope="col">Signed in</th>
              <th scope="col">Last seen</th>
              <th scope="col">
                <span className="admin-sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id}>
                <td className="admin-cell-wrap">
                  <span className="admin-mono">{session.userAgent.slice(0, 52)}</span>
                  {session.current ? (
                    <>
                      <br />
                      <span className="admin-pill admin-pill--published">this device</span>
                    </>
                  ) : null}
                </td>
                <td className="admin-mono">{session.ip}</td>
                <td className="admin-muted">
                  {new Date(session.createdAt).toLocaleString()}
                </td>
                <td className="admin-muted">
                  {new Date(session.lastSeenAt).toLocaleString()}
                </td>
                <td>
                  {session.current ? (
                    <span className="admin-muted">—</span>
                  ) : (
                    <ActionForm
                      action={revokeSessionAction}
                      fields={{ sessionId: session.id }}
                      label="Revoke"
                      variant="danger"
                      confirm={{
                        title: "Revoke this session?",
                        body: "That device will be signed out immediately and will need the password again.",
                        confirmLabel: "Revoke",
                      }}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={revokeOtherSessionsAction} className="admin-btn-row">
        <SubmitButton variant="ghost" pendingLabel="Signing out…">
          Sign out all other devices
        </SubmitButton>
      </form>

      <p className="admin-hint">
        Session {currentId.slice(0, 8)}… is the one you are using now.
      </p>
    </div>
  );
}
