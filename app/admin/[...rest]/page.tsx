import { notFound } from "next/navigation";

import type { Metadata } from "next";

/**
 * Unmatched `/admin/...` addresses.
 *
 * App Router uses the root `not-found` for a URL that matches no route at all,
 * which would show the clinic site around an admin breadcrumb. This catch-all
 * matches last (every real admin route is more specific), so an unknown admin
 * URL lands on `app/admin/not-found.tsx` inside the panel chrome instead.
 */

export const metadata: Metadata = {
  title: "Not found · Clinic admin",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminCatchAll() {
  notFound();
}
