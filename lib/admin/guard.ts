import { redirect } from "next/navigation";

import { getSession } from "@/lib/admin/auth";

/**
 * Page-level guard. Redirects instead of throwing so the browser lands on the
 * login screen rather than an error page.
 */
export async function requirePage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}
