import type { Metadata } from "next";
import { redirect } from "next/navigation";

import LoginForm from "@/components/admin/LoginForm";
import { getSession } from "@/lib/admin/auth";
import { getAccountFile } from "@/lib/admin/store";

export const metadata: Metadata = {
  title: "Sign in · Clinic admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const session = await getSession();
  if (session) redirect("/admin");

  const params = await searchParams;
  const expired = params.expired === "1";
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;

  const { accounts } = getAccountFile();
  const account = accounts[0];

  return (
    <div className="admin-login">
      <div className="admin-login-brand">
        <strong>Clinic admin</strong>
        <span>Noida Orthopaedic Clinic</span>
      </div>

      {account ? (
        <LoginForm
          email={account.email}
          notice={
            expired
              ? "Your session has expired. Sign in again to continue — anything you had not saved was not saved."
              : undefined
          }
          next={nextParam}
        />
      ) : (
        <>
          <p className="admin-banner admin-banner--warn">
            No admin account exists yet.
          </p>
          <p className="admin-hint">
            Add a password to the server environment and restart, then reload this
            page:
          </p>
          <pre className="admin-input admin-mono" style={{ whiteSpace: "pre-wrap" }}>
            ADMIN_PASSWORD=your-strong-password
          </pre>
          <p className="admin-hint" style={{ marginTop: 12 }}>
            The first sign-in hashes it (scrypt) into <code>data/cms/account.json</code>
            — the plaintext is never stored.
          </p>
        </>
      )}
    </div>
  );
}
