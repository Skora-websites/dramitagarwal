import Link from "next/link";

/**
 * Admin 404. Unmatched `/admin/...` URLs land here rather than on the public
 * not-found page, which would show the clinic site around an admin breadcrumb.
 */
export default function AdminNotFound() {
  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>This admin page doesn&apos;t exist</h1>
          <p>The address may be mistyped, or the item was deleted.</p>
        </div>
      </div>

      <div className="admin-btn-row">
        <Link className="admin-btn" href="/admin">
          Back to dashboard
        </Link>
        <Link className="admin-btn admin-btn--ghost" href="/admin/blogs">
          Open the blog list
        </Link>
      </div>
    </div>
  );
}
