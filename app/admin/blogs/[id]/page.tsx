import { notFound, redirect } from "next/navigation";

import { requirePage } from "@/lib/admin/guard";
import { getBlogs } from "@/lib/admin/store";

/**
 * The editor now lives in an overlay above /admin/blogs. This route exists only
 * so older links (the dashboard, a bookmark) still land on the right post.
 */
export default async function AdminBlogEditorRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePage();
  const { id } = await params;
  if (!getBlogs().some((post) => post.id === id)) notFound();
  redirect(`/admin/blogs?edit=${id}`);
}
