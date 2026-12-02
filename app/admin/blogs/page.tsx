import Link from "next/link";

import BlogList from "@/components/admin/BlogList";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getBlogs } from "@/lib/admin/store";
import { SITE_URL } from "@/lib/site";
import type { ContentStatus } from "@/lib/admin/types";

export const metadata = { title: "Blogs · Clinic admin" };

const STATUSES: ContentStatus[] = ["published", "draft", "scheduled"];

export default async function AdminBlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; edit?: string }>;
}) {
  await requirePage();
  const params = await searchParams;
  const requested = params.status as ContentStatus | undefined;
  const initialStatus =
    requested && STATUSES.includes(requested) ? requested : ("all" as const);

  const posts = getBlogs();
  // ?edit=<id> deep-links straight into the overlay (the old editor route
  // redirects here), so a bookmarked link still lands on the right post.
  const editId = params.edit && posts.some((post) => post.id === params.edit)
    ? params.edit
    : null;
  // A deep link to a deleted article must say so rather than opening nothing.
  const missingEdit = Boolean(params.edit) && editId === null;

  return (
    <div>
      <h1 className="admin-h1">Blogs</h1>
      <p className="admin-lede">
        Search, filter and edit articles. Editing opens over this list — the page
        behind stays put, so closing returns you exactly where you were.
      </p>

      <BlogList
        posts={posts}
        images={listImages()}
        siteUrl={SITE_URL}
        initialStatus={initialStatus}
        initialEditId={editId}
        missingEdit={missingEdit}
      />

      <p className="admin-hint">
        Looking for the article list the site already links to?{" "}
        <Link className="admin-link" href="/blog" target="_blank">
          Open /blog ↗
        </Link>
      </p>
    </div>
  );
}
