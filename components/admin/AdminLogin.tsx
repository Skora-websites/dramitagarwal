"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!configured) {
    return (
      <div className="admin-card">
        <h1 className="admin-title">Admin is not set up yet</h1>
        <p className="admin-text">
          Add a password to the server environment and restart:
        </p>
        <pre className="admin-code">ADMIN_PASSWORD=your-strong-password</pre>
        <p className="admin-text">
          Optional: <code>ADMIN_SECRET</code> to sign the session cookie with a
          key that is not the password itself.
        </p>
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Sign-in failed.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Network error — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-card" onSubmit={submit}>
      <h1 className="admin-title">Clinic admin</h1>
      <p className="admin-text">
        Pick which articles appear in the home page journal block.
      </p>
      <label className="admin-label" htmlFor="admin-password">
        Password
      </label>
      <input
        id="admin-password"
        className="admin-input"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      {error ? <p className="admin-error">{error}</p> : null}
      <button className="admin-button" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
