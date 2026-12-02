import Link from "next/link";

import { requirePage } from "@/lib/admin/guard";
import {
  getActivity,
  getBlogs,
  getGallery,
  getHome,
  getSettings,
} from "@/lib/admin/store";
import { seoChecks } from "@/lib/admin/validate";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function when(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

export default async function AdminDashboard() {
  const session = await requirePage();
  const posts = getBlogs();
  const slides = getGallery();
  const home = getHome();
  const settings = getSettings();
  const activity = getActivity();

  const published = posts.filter((post) => post.status === "published");
  const drafts = posts.filter((post) => post.status === "draft");
  const scheduled = posts.filter((post) => post.status === "scheduled");
  const liveSlides = slides.filter((slide) => slide.status === "published");

  const recent = [...posts]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  // Real checks on real records — not analytics.
  const attention = posts
    .map((post) => ({
      post,
      issues: seoChecks(post).filter((check) => check.level === "warn"),
    }))
    .filter((item) => item.issues.length > 0);

  const settingsTouched = settings.updatedBy !== "Site import";

  return (
    <div>
      <h1 className="admin-h1">Welcome back, {session.account.name}</h1>
      <p className="admin-lede">
        Everything on the website that this panel can change, in one place. Counts
        below are read straight from the content store — no invented numbers.
      </p>

      <div className="admin-cards">
        <div className="admin-card">
          <p className="admin-card-label">Published posts</p>
          <p className="admin-card-value">{published.length}</p>
          <p className="admin-card-note">
            <Link href="/admin/blogs?status=published">View published</Link>
          </p>
        </div>
        <div className="admin-card">
          <p className="admin-card-label">Drafts</p>
          <p className="admin-card-value">{drafts.length}</p>
          <p className="admin-card-note">
            <Link href="/admin/blogs?status=draft">Open drafts</Link>
          </p>
        </div>
        <div className="admin-card">
          <p className="admin-card-label">Scheduled</p>
          <p className="admin-card-value">{scheduled.length}</p>
          <p className="admin-card-note">
            {scheduled.length
              ? `Next: ${when(scheduled[0].scheduledFor)}`
              : "Nothing queued"}
          </p>
        </div>
        <div className="admin-card">
          <p className="admin-card-label">Gallery slides</p>
          <p className="admin-card-value">{liveSlides.length}</p>
          <p className="admin-card-note">
            {slides.length - liveSlides.length} hidden ·{" "}
            <Link href="/admin/gallery">Manage</Link>
          </p>
        </div>
        <div className="admin-card">
          <p className="admin-card-label">Home page</p>
          <p className="admin-card-value">
            {home.updatedBy === "Site import" ? "Imported" : "Edited"}
          </p>
          <p className="admin-card-note">
            Updated {when(home.updatedAt)} ·{" "}
            <Link href="/admin/home">Edit content</Link>
          </p>
        </div>
        <div className="admin-card">
          <p className="admin-card-label">Site settings</p>
          <p className="admin-card-value">{settingsTouched ? "Edited" : "Default"}</p>
          <p className="admin-card-note">
            Updated {when(settings.updatedAt)} ·{" "}
            <Link href="/admin/settings">Review</Link>
          </p>
        </div>
      </div>

      <div className="admin-grid admin-grid--two">
        <section className="admin-section">
          <div className="admin-section-head">
            <div>
              <h2 className="admin-h2">Recently updated posts</h2>
              <p className="admin-h2-hint">Newest edits first.</p>
            </div>
            <Link className="admin-link" href="/admin/blogs">
              All posts
            </Link>
          </div>

          {recent.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">Post</th>
                    <th scope="col">Status</th>
                    <th scope="col">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((post) => (
                    <tr key={post.id}>
                      <td className="admin-cell-wrap">
                        <Link href={`/admin/blogs/${post.id}`}>{post.title}</Link>
                      </td>
                      <td>
                        <span className={`admin-pill admin-pill--${post.status}`}>
                          {post.status}
                        </span>
                      </td>
                      <td className="admin-muted">{when(post.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty">
              <h3>No posts yet</h3>
              <p>Articles you create appear here.</p>
              <Link className="admin-btn" href="/admin/blogs">
                Go to blogs
              </Link>
            </div>
          )}
        </section>

        <section className="admin-section">
          <div className="admin-section-head">
            <div>
              <h2 className="admin-h2">Recent activity</h2>
              <p className="admin-h2-hint">The last things changed in this panel.</p>
            </div>
          </div>

          <ul className="admin-check-list">
            {activity.slice(0, 8).map((entry) => (
              <li key={entry.id}>
                <span className="admin-check-mark" aria-hidden="true">
                  •
                </span>
                <span>
                  <strong>{entry.action}</strong> — {entry.target}
                  <br />
                  <span className="admin-muted" style={{ fontSize: 12 }}>
                    {entry.actor} · {when(entry.at)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Content that needs attention</h2>
            <p className="admin-h2-hint">
              Missing excerpts, empty bodies and other gaps worth fixing. These are
              housekeeping checks, not a search-ranking score.
            </p>
          </div>
        </div>

        {attention.length ? (
          <ul className="admin-check-list">
            {attention.slice(0, 6).map(({ post, issues }) => (
              <li key={post.id} data-level="warn">
                <span className="admin-check-mark" aria-hidden="true">
                  !
                </span>
                <span>
                  <Link className="admin-link" href={`/admin/blogs/${post.id}`}>
                    {post.title}
                  </Link>
                  <br />
                  <span className="admin-muted" style={{ fontSize: 12.5 }}>
                    {issues.map((issue) => issue.message).join(" ")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-hint">
            Every post has an excerpt, a body and share metadata. Nothing to fix.
          </p>
        )}
      </section>
    </div>
  );
}
