"use client";

import { useActionState, useEffect, useId, useRef } from "react";

import { loginAction, type ActionState } from "@/lib/admin/actions";
import { SubmitButton } from "@/components/admin/ui";

export default function LoginForm({
  email,
  notice,
  next,
}: {
  email: string;
  /** Reason shown above the form, e.g. an expired session. */
  notice?: string;
  /** Where to go after a successful sign-in. */
  next?: string;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, {
    ok: false,
    message: "",
  });
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const bannerId = useId();
  const fieldErrors = state.fieldErrors ?? {};

  // Failed sign-in: put the caret where the correction usually goes, and mark
  // the fields so the red border is not the only signal.
  useEffect(() => {
    if (state.message && !state.ok) {
      emailRef.current?.setAttribute("aria-invalid", "true");
      passwordRef.current?.setAttribute("aria-invalid", "true");
      emailRef.current?.setAttribute("aria-describedby", bannerId);
      passwordRef.current?.setAttribute("aria-describedby", bannerId);
      if (!emailRef.current?.value) emailRef.current?.focus();
      else passwordRef.current?.focus();
    }
  }, [state, bannerId]);

  return (
    <form action={formAction} className="admin-grid" noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}

      {notice ? (
        <p className="admin-banner admin-banner--info" role="status">
          {notice}
        </p>
      ) : null}

      {state.message && !state.ok ? (
        <p
          id={bannerId}
          className="admin-banner admin-banner--error"
          role="alert"
          aria-live="assertive"
        >
          {state.message}
        </p>
      ) : null}

      <div className="admin-field">
        <label className="admin-label" htmlFor="login-email">
          <span>Email</span>
        </label>
        <input
          id="login-email"
          name="email"
          ref={emailRef}
          type="email"
          className="admin-input"
          defaultValue={email}
          autoComplete="username"
          required
          autoFocus
          aria-invalid={fieldErrors.email ? "true" : undefined}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
        />
        {fieldErrors.email ? (
          <span className="admin-error" id="login-email-error" role="alert">
            {fieldErrors.email}
          </span>
        ) : null}
      </div>

      <div className="admin-field">
        <label className="admin-label" htmlFor="login-password">
          <span>Password</span>
        </label>
        <input
          id="login-password"
          name="password"
          ref={passwordRef}
          type="password"
          className="admin-input"
          autoComplete="current-password"
          required
          aria-invalid={fieldErrors.password ? "true" : undefined}
          aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
        />
        {fieldErrors.password ? (
          <span className="admin-error" id="login-password-error" role="alert">
            {fieldErrors.password}
          </span>
        ) : null}
        <span className="admin-hint">
          Set with <code>ADMIN_PASSWORD</code> when the account was created.
        </span>
      </div>

      <div className="admin-btn-row">
        <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
      </div>
    </form>
  );
}
