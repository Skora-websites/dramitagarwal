"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { BlogPostFull } from "@/lib/blog-content";

const MAX = 3;

export default function AdminPanel({
  posts,
  initialSlugs,
}: {
  posts: BlogPostFull[];
  initialSlugs: string[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(initialSlugs);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function toggle(slug: string) {
    setStatus(null);
    setError(null);
    setSelected((current) => {
      if (current.includes(slug)) {
        return current.filter((item) => item !== slug);
      }
      if (current.length >= MAX) {
        setError(`Only ${MAX} articles fit on the home page — untick one first.`);
        return current;
      }
      return [...current, slug];
    });
  }

  function move(slug: string, direction: -1 | 1) {
    setSelected((current) => {
      const index = current.indexOf(slug);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= current.length) return current;
      const copy = [...current];
      copy[index] = copy[next];
      copy[next] = slug;
      return copy;
    });
    setStatus(null);
  }

  async function save() {
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const response = await fetch("/api/admin/selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: selected }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        slugs?: string[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error ?? "Could not save.");
        return;
      }
      setSelected(data.slugs ?? selected);
      setStatus("Saved. The home page will show these on the next visit.");
      router.refresh();
    } catch {
      setError("Network error — try again.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => {});
    router.refresh();
  }

  const position = (slug: string) => selected.indexOf(slug) + 1;

  return (
    <div className="admin-shell">
      <header className="admin-head">
        <div>
          <h1 className="admin-title">Home page articles</h1>
          <p className="admin-text">
            Tick up to {MAX} articles. Position 1 sits on the left, position 2
            is the large feature card, position 3 on the right.
          </p>
        </div>
        <button className="admin-link" type="button" onClick={signOut}>
          Sign out
        </button>
      </header>

      <section className="admin-card">
        <h2 className="admin-subtitle">Selected ({selected.length}/{MAX})</h2>
        {selected.length === 0 ? (
          <p className="admin-text">
            Nothing picked yet — the three newest articles are shown instead.
          </p>
        ) : (
          <ol className="admin-slots">
            {selected.map((slug) => {
              const post = posts.find((item) => item.slug === slug);
              return (
                <li className="admin-slot" key={slug}>
                  <span className="admin-slot-index">{position(slug)}</span>
                  <span className="admin-slot-title">
                    {post?.title ?? slug}
                  </span>
                  <span className="admin-slot-actions">
                    <button
                      type="button"
                      className="admin-mini"
                      onClick={() => move(slug, -1)}
                      aria-label={`Move ${post?.title ?? slug} up`}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="admin-mini"
                      onClick={() => move(slug, 1)}
                      aria-label={`Move ${post?.title ?? slug} down`}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="admin-mini"
                      onClick={() => toggle(slug)}
                      aria-label={`Remove ${post?.title ?? slug}`}
                    >
                      ✕
                    </button>
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <div className="admin-actions">
          <button
            className="admin-button"
            type="button"
            onClick={save}
            disabled={busy}
          >
            {busy ? "Saving…" : "Save selection"}
          </button>
          {status ? <span className="admin-ok">{status}</span> : null}
          {error ? <span className="admin-error">{error}</span> : null}
        </div>
      </section>

      <section className="admin-card">
        <h2 className="admin-subtitle">All articles</h2>
        <ul className="admin-post-list">
          {posts.map((post) => {
            const checked = selected.includes(post.slug);
            return (
              <li
                key={post.slug}
                className={`admin-post${checked ? " is-checked" : ""}`}
              >
                <label className="admin-post-label">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(post.slug)}
                  />
                  <span className="admin-post-thumb">
                    <Image
                      src={post.image}
                      alt=""
                      fill
                      sizes="72px"
                      className="admin-post-image"
                    />
                  </span>
                  <span className="admin-post-body">
                    <span className="admin-post-meta">
                      {post.category} · {post.date} · {post.readTime}
                    </span>
                    <span className="admin-post-title">{post.title}</span>
                    <span className="admin-post-excerpt">{post.excerpt}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
