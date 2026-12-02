import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { getSession } from "@/lib/admin/auth";
import "./admin.css";

export const metadata: Metadata = {
  title: "Clinic admin",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // The layout decides shell vs bare, but every page and every action checks the
  // session again — a layout is not an authorization boundary.
  const session = await getSession();

  if (!session) {
    return <div className="admin-shell admin-shell--bare">{children}</div>;
  }

  return (
    <AdminShell
      accountName={session.account.name}
      accountEmail={session.account.email}
    >
      {children}
    </AdminShell>
  );
}
