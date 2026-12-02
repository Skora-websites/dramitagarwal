"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Admin error boundary. Renders inside `app/admin/layout.tsx`, so a signed-in
 * user keeps the sidebar and can move somewhere useful; the failed screen says
 * whether the change was saved (it was not) instead of dumping a stack trace.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin] screen failed", error);
  }, [error]);

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>This screen couldn&apos;t load</h1>
          <p>
            The panel failed while loading this page. Nothing was saved, and no
            content on the site changed.
          </p>
        </div>
      </div>

      <div className="admin-banner admin-banner--error" role="alert">
        Try again. If it happens every time, sign out and back in — an expired
        session is the most common cause.
      </div>

      <div className="admin-btn-row">
        <button type="button" className="admin-btn" onClick={reset}>
          Try again
        </button>
        <Link className="admin-btn admin-btn--ghost" href="/admin">
          Back to dashboard
        </Link>
        <Link className="admin-btn admin-btn--ghost" href="/admin/login">
          Sign in again
        </Link>
      </div>

      {error.digest ? (
        <p className="admin-hint" style={{ marginTop: 18 }}>
          Reference: <code>{error.digest}</code>
        </p>
      ) : null}
    </div>
  );
}
