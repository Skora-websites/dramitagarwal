"use client";

import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  createPostAction,
  deletePostAction,
  duplicatePostAction,
  type ActionState,
} from "@/lib/admin/actions";
import { ActionForm, SubmitButton } from "@/components/admin/ui";
import BlogEditorModal from "@/components/admin/BlogEditorModal";
import type { BlogRecord, ContentStatus } from "@/lib/admin/types";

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

const FILTERS: { id: ContentStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
];

export default function BlogList({
  posts,
  images,
  siteUrl,
  initialStatus,
  initialEditId,
  missingEdit = false,
}: {
  posts: BlogRecord[];
  images: string[];
  siteUrl: string;
  initialStatus: ContentStatus | "all";
  initialEditId: string | null;
  /** True when `?edit=` named a post that no longer exists. */
  missingEdit?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ContentStatus | "all">(initialStatus);
  const [category, setCategory] = useState("all");

  // Which post the overlay is showing. A freshly created draft can arrive
  // before the list refreshes, so it is kept here until it lands in `posts`.
  const [editingId, setEditingId] = useState<string | null>(initialEditId);
  const [freshPost, setFreshPost] = useState<BlogRecord | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const [createState, createAction] = useActionState(createPostAction, {
    ok: false,
    message: "",
  } as ActionState & { post?: BlogRecord });

  useEffect(() => {
    if (createState.ok && createState.post) {
      setFreshPost(createState.post);
      setEditingId(createState.post.id);
    }
  }, [createState]);

  const openEditor = (id: string) => {
    triggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setEditingId(id);
    setFreshPost(null);
  };

  const closeEditor = () => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    setEditingId(null);
    setFreshPost(null);
    router.refresh();

    // Focus goes back to whatever opened the overlay. A freshly created post
    // re-renders the "New post" button, so that node can be detached — fall back
    // to the list itself rather than dropping focus on the document body.
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected) {
        trigger.focus();
        return;
      }
      const fallback =
        document.querySelector<HTMLElement>("[data-new-post] button") ??
        document.querySelector<HTMLElement>(".admin-title-btn");
      fallback?.focus();
    });
  };

  const editing = freshPost ?? posts.find((post) => post.id === editingId) ?? null;

  const categories = useMemo(
    () => Array.from(new Set(posts.map((post) => post.category))).sort(),
    [posts],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts
      .filter((post) => (status === "all" ? true : post.status === status))
      .filter((post) => (category === "all" ? true : post.category === category))
      .filter((post) =>
        needle
          ? post.title.toLowerCase().includes(needle) ||
            post.slug.includes(needle) ||
            post.excerpt.toLowerCase().includes(needle)
          : true,
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [posts, query, status, category]);

  return (
    <div>
      {missingEdit ? (
        <p className="admin-banner admin-banner--warn" role="alert">
          That article no longer exists — it may have been deleted in another
          tab. Pick one from the list below.
        </p>
      ) : null}

      <div className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">All posts</h2>
            <p className="admin-h2-hint">
              {filtered.length} of {posts.length} shown
            </p>
          </div>
          <form action={createAction} data-new-post>
            <SubmitButton pendingLabel="Creating…">New post</SubmitButton>
          </form>
        </div>

        {createState.message && !createState.ok ? (
          <p className="admin-banner admin-banner--error" role="alert">
            {createState.message}
          </p>
        ) : null}

        <div className="admin-grid admin-grid--two" style={{ marginBottom: 16 }}>
          <div className="admin-field">
            <label className="admin-label" htmlFor="blog-search">
              <span>Search</span>
            </label>
            <input
              id="blog-search"
              type="search"
              className="admin-input"
              placeholder="Title, slug or excerpt"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="admin-grid admin-grid--two">
            <div className="admin-field">
              <label className="admin-label" htmlFor="blog-category">
                <span>Category</span>
              </label>
              <select
                id="blog-category"
                className="admin-select"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-field">
              <span className="admin-label">
                <span>Status</span>
              </span>
              <div className="admin-btn-row" role="group" aria-label="Filter by status">
                {FILTERS.map((filter) => (
                  <button
                    key={filter.id}
                    type="button"
                    className={`admin-btn admin-btn--sm${status === filter.id ? "" : " admin-btn--ghost"}`}
                    aria-pressed={status === filter.id}
                    onClick={() => setStatus(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {filtered.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Post</th>
                  <th scope="col">Status</th>
                  <th scope="col">Author</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((post) => (
                  <tr key={post.id}>
                    <td className="admin-cell-wrap">
                      <button
                        type="button"
                        className="admin-title-btn"
                        onClick={() => openEditor(post.id)}
                      >
                        {post.title}
                      </button>
                      <br />
                      <span className="admin-muted admin-mono">/blog/{post.slug}</span>
                    </td>
                    <td>
                      <span className={`admin-pill admin-pill--${post.status}`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="admin-muted">{post.author}</td>
                    <td className="admin-muted">{when(post.updatedAt)}</td>
                    <td>
                      <div className="admin-btn-row">
                        <button
                          type="button"
                          className="admin-btn admin-btn--ghost admin-btn--sm"
                          onClick={() => openEditor(post.id)}
                        >
                          Edit
                        </button>
                        <Link
                          className="admin-btn admin-btn--ghost admin-btn--sm"
                          href={`/admin/blogs/${post.id}/preview`}
                          target="_blank"
                        >
                          Preview
                        </Link>
                        <ActionForm
                          action={duplicatePostAction}
                          fields={{ id: post.id }}
                          label="Duplicate"
                          pendingLabel="…"
                        />
                        <ActionForm
                          action={deletePostAction}
                          fields={{ id: post.id }}
                          label="Delete"
                          variant="danger"
                          confirm={{
                            title: "Delete this post?",
                            body: `“${post.title}” will be removed permanently. Unpublish it instead if you only want it off the site.`,
                            confirmLabel: "Delete post",
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            <h3>No posts match</h3>
            <p>
              {posts.length
                ? "Try clearing the search or switching the status filter."
                : "Create your first article to get started."}
            </p>
            <form action={createAction} data-new-post>
              <SubmitButton pendingLabel="Creating…">New post</SubmitButton>
            </form>
          </div>
        )}
      </div>

      {editing ? (
        <BlogEditorModal
          key={editing.id}
          post={editing}
          isNew={Boolean(freshPost && freshPost.id === editing.id)}
          images={images}
          siteUrl={siteUrl}
          onClose={closeEditor}
        />
      ) : null}
    </div>
  );
}
