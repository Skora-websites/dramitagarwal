"use client";

/**
 * The blog editor, as an overlay above the list.
 *
 * A native <dialog> does the heavy lifting: it traps focus, closes on Escape and
 * makes the page behind it inert. On top of that this file adds the three tabs,
 * a close that asks before discarding edits, and a primary action whose label
 * follows the status you have chosen.
 */

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";

import {
  deletePostAction,
  duplicatePostAction,
  savePostAction,
  type ActionState,
} from "@/lib/admin/actions";
import { seoChecks, slugify } from "@/lib/admin/validate";
import RichEditor from "@/components/admin/RichEditor";
import {
  ActionForm,
  CharField,
  Feedback,
  ImageField,
  SubmitButton, useFocusFirstError } from "@/components/admin/ui";
import { useDirty } from "@/components/admin/useDirty";
import type { BlogRecord, ContentStatus } from "@/lib/admin/types";

const EMPTY: ActionState = { ok: false, message: "" };

const CATEGORIES = [
  "ACL & Knee",
  "Shoulder Care",
  "Sports Medicine",
  "Recovery & Rehab",
];

type Tab = "content" | "seo" | "publishing";

const TABS: { id: Tab; label: string }[] = [
  { id: "content", label: "Content" },
  { id: "seo", label: "SEO" },
  { id: "publishing", label: "Publishing" },
];

/** Which tab a validation error belongs to, so the first one can be shown. */
/** One line per tab, so each one states its own job. */
const TAB_PURPOSE: Record<Tab, string> = {
  content:
    "Write the article: the words, the featured image and the byline — everything a reader sees.",
  seo:
    "How the post looks in search results and when it is shared, and whether crawlers may keep it.",
  publishing:
    "Who can see this post, when it goes live, and the state it is in right now.",
};

const TAB_FOR_FIELD: Record<string, Tab> = {
  title: "content",
  slug: "content",
  contentHtml: "content",
  cover: "content",
  scheduledFor: "publishing",
  metaTitle: "seo",
  metaDescription: "seo",
  canonical: "seo",
  ogImage: "seo",
};

const dateTimeValue = (iso: string | null) => (iso ? iso.slice(0, 16) : "");

/** Anything a Tab key can land on inside the overlay. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function BlogEditorModal({
  post,
  images,
  siteUrl,
  isNew = false,
  onClose,
}: {
  post: BlogRecord;
  images: string[];
  siteUrl: string;
  /** True for a post created seconds ago and never saved by hand. */
  isNew?: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  // Only one editor is open at a time, so a fixed id keeps the tab wiring
  // stable and deep-linkable.
  const tabsId = "blog-editor";

  const [state, formAction] = useActionState(savePostAction, EMPTY);
  const { dirty, markDirty, reset } = useDirty();
  const [tab, setTab] = useState<Tab>("content");
  const [confirmClose, setConfirmClose] = useState(false);

  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  // A slug comes "already customised" on the edit form, and becomes customised
  // the moment someone types in the field. Only an empty field follows the title.
  // A brand-new post follows its title from the start; a saved post keeps the
  // slug it already has, because that URL may be live.
  const [slugIsCustom, setSlugIsCustom] = useState(isNew ? false : Boolean(post.slug.trim()));
  const [contentHtml, setContentHtml] = useState(post.contentHtml ?? "");
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [status, setStatus] = useState<ContentStatus>(post.status);
  const [scheduledFor, setScheduledFor] = useState(dateTimeValue(post.scheduledFor));
  const [metaTitle, setMetaTitle] = useState(post.seo.metaTitle);
  const [metaKeywords, setMetaKeywords] = useState(post.seo.metaKeywords ?? "");
  const [metaDescription, setMetaDescription] = useState(post.seo.metaDescription);
  const [ogTitle, setOgTitle] = useState(post.seo.ogTitle);
  const [ogDescription, setOgDescription] = useState(post.seo.ogDescription);

  /* --- open / close ----------------------------------------------------- */

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const closed = useRef(false);
  const allowClose = useRef(false);

  const closeNow = () => {
    if (closed.current) return;
    closed.current = true;
    allowClose.current = true;
    dialogRef.current?.close();
    onClose();
  };

  const requestClose = () => {
    if (dirty) setConfirmClose(true);
    else closeNow();
  };

  // Escape is handled at the browser level and its `cancel` event is not
  // cancelable in Chrome, so it cannot be prevented. The guard therefore listens
  // for `close` and, when there were unsaved edits, puts the dialog straight back
  // up with the warning visible instead of losing the work.
  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCancel = (event: Event) => {
      event.preventDefault();
      requestCloseRef.current();
    };
    const onDialogClose = () => {
      if (allowClose.current) {
        onCloseRef.current();
        return;
      }
      if (!dirtyRef.current) {
        onCloseRef.current();
        return;
      }
      // Re-open in the same task: the reader sees the warning, not a closed panel.
      setConfirmClose(true);
      dialog.showModal();
    };

    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onDialogClose);
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onDialogClose);
    };
  }, []);

  /* --- save ------------------------------------------------------------- */

  useEffect(() => {
    if (!state.ok) return;
    reset();
    router.refresh();
  }, [state, reset, router]);

  // A status change from a header shortcut lands back through props.
  useEffect(() => {
    setStatus(post.status);
    setScheduledFor(dateTimeValue(post.scheduledFor));
  }, [post.status, post.scheduledFor, post.id]);

  const errors = state.fieldErrors ?? {};
  useFocusFirstError(state);

  /**
   * WordPress rule: the slug follows the title until the slug field is edited by
   * hand. Clearing the field (an empty value) hands it back to the title.
   */
  const onTitleChange = (next: string) => {
    setTitle(next);
    if (!slugIsCustom) setSlug(slugify(next));
    markDirty();
  };

  const onSlugChange = (next: string) => {
    setSlug(next);
    setSlugIsCustom(next.trim() !== "");
    markDirty();
  };

  useEffect(() => {
    const first = Object.keys(errors)[0];
    if (first && TAB_FOR_FIELD[first]) setTab(TAB_FOR_FIELD[first]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const liveChecks = useMemo(
    () =>
      seoChecks({
        ...post,
        title,
        slug,
        excerpt,
        cover: post.cover,
        status,
        seo: { ...post.seo, metaTitle, metaDescription },
      }),
    [post, title, slug, excerpt, status, metaTitle, metaDescription],
  );
  const warnings = liveChecks.filter((check) => check.level === "warn");

  const slugUrl = `${siteUrl}/blog/${slug || "your-slug"}`;
  const canonical = post.seo.canonical || `/blog/${slug}`;
  const robots = `${post.seo.index ? "index" : "noindex"}, ${
    post.seo.follow ? "follow" : "nofollow"
  }`;
  const shareImage = post.seo.ogImage || post.cover;

  /**
   * Keeps Tab inside the card. Chrome's modal dialog only sets the initial
   * focus, so tabbing past the last control can land on the document body.
   */
  const trapTab = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element.offsetParent !== null || element === document.activeElement,
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (!active || !dialog.contains(active)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
    if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    }
  };

  const primaryLabel =
    status === "published" ? "Publish" : status === "scheduled" ? "Schedule" : "Save draft";

  /* --- render ----------------------------------------------------------- */

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog admin-dialog--editor"
      aria-labelledby={`${tabsId}-title`}
      onKeyDown={trapTab}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === dialogRef.current) requestClose();
      }}
    >
      <header className="admin-editor-head">
        <div className="admin-editor-headings">
          <p className="admin-editor-kicker">
            <span className={`admin-pill admin-pill--${post.status}`}>{post.status}</span>
            <span className="admin-muted">
              Updated {new Date(post.updatedAt).toLocaleString()}
            </span>
          </p>
          <h2 className="admin-editor-title" id={`${tabsId}-title`}>
            {title || "Untitled article"}
          </h2>
        </div>

        <div className="admin-editor-head-actions">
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
            onDone={(result) => {
              if (result.ok) closeNow();
            }}
          />
          <button
            type="button"
            className="admin-editor-close"
            onClick={requestClose}
            aria-label="Close the editor"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      </header>

      {confirmClose ? (
        <div className="admin-editor-confirm" role="alertdialog" aria-label="Unsaved changes">
          <p>
            <strong>Unsaved changes.</strong> Close the editor and lose them?
          </p>
          <div className="admin-btn-row">
            <button
              type="button"
              className="admin-btn admin-btn--ghost admin-btn--sm"
              onClick={() => setConfirmClose(false)}
              autoFocus
            >
              Keep editing
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger admin-btn--sm"
              onClick={closeNow}
            >
              Discard changes
            </button>
          </div>
        </div>
      ) : null}

      <div className="admin-editor-tabs" role="tablist" aria-label="Editor sections">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${tabsId}-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`${tabsId}-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            className="admin-tab"
            onClick={() => setTab(item.id)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              event.preventDefault();
              const index = TABS.findIndex((entry) => entry.id === tab);
              const next =
                event.key === "ArrowRight"
                  ? TABS[(index + 1) % TABS.length]
                  : TABS[(index - 1 + TABS.length) % TABS.length];
              setTab(next.id);
              document.getElementById(`${tabsId}-tab-${next.id}`)?.focus();
            }}
          >
            {item.label}
            {item.id === "seo" && warnings.length ? (
              <span className="admin-tab-count" aria-label={`${warnings.length} checks`}>
                {warnings.length}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <form
        ref={formRef}
        action={formAction}
        onChange={markDirty}
        className="admin-editor-form"
        noValidate
      >
        <input type="hidden" name="id" value={post.id} />

        <div className="admin-editor-body">
          <p className="admin-tab-purpose">{TAB_PURPOSE[tab]}</p>

          <Feedback state={state} />

          {state.message && !state.ok && Object.keys(errors).length ? (
            <ul className="admin-editor-errors" role="alert">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}

          {/* ---------------------------------------------------------------
              Content: the article itself — everything a reader will see.
              --------------------------------------------------------------- */}
          <div
            role="tabpanel"
            id={`${tabsId}-panel-content`}
            aria-labelledby={`${tabsId}-tab-content`}
            hidden={tab !== "content"}
            className="admin-grid"
          >
            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Title and summary</h3>
                  <p className="admin-h2-hint">
                    What the post is called and how it reads on cards and in the
                    journal list.
                  </p>
                </div>
              </div>

              <div className="admin-grid admin-grid--two">
                <CharField
                  name="title"
                  label="Title"
                  max={120}
                  value={title}
                  onChange={onTitleChange}
                  error={errors.title}
                  required
                />
                <CharField
                  name="slug"
                  label="Slug"
                  max={90}
                  value={slug}
                  onChange={onSlugChange}
                  error={errors.slug}
                  hint="Auto-filled from the blog title as you type. Edit it to customize; clear it to re-fill automatically."
                />
              </div>

              <CharField
                name="excerpt"
                label="Excerpt"
                max={320}
                multiline
                rows={3}
                value={excerpt}
                onChange={setExcerpt}
                error={errors.excerpt}
                hint="The two-line summary under the title on cards."
              />
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Featured image</h3>
                  <p className="admin-h2-hint">
                    Shown on the card, at the top of the article, and in link previews
                    when no share image is set.
                  </p>
                </div>
              </div>

              <div className="admin-grid admin-grid--two">
                <ImageField
                  name="cover"
                  label="Image"
                  images={images}
                  defaultValue={post.cover}
                  error={errors.cover}
                />
                <CharField
                  name="cover-alt"
                  label="Alt text"
                  max={160}
                  defaultValue={post.coverAlt}
                  hint="Describe the photo for anyone using a screen reader."
                />
              </div>
            </section>

            <section className="admin-editor-body-blocks">
              <h3 className="admin-h2">Article body</h3>
              <p className="admin-h2-hint">
                The piece itself. Rich paste keeps formatting; nothing executable is
                stored.
              </p>
              <RichEditor
                initialHtml={post.contentHtml ?? ""}
                images={images}
                onChange={setContentHtml}
                error={errors.contentHtml}
              />
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Byline and filing</h3>
                  <p className="admin-h2-hint">
                    Who wrote it, where it is filed, and the reading time shown beside
                    the date.
                  </p>
                </div>
              </div>

              <div className="admin-grid admin-grid--two">
                <CharField
                  name="author"
                  label="Author"
                  max={80}
                  defaultValue={post.author}
                />
                <div className="admin-field">
                  <label className="admin-label" htmlFor="post-category">
                    <span>Category</span>
                  </label>
                  <select
                    id="post-category"
                    name="category"
                    className="admin-select"
                    defaultValue={post.category}
                  >
                    {[...new Set([post.category, ...CATEGORIES])].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <span className="admin-hint">
                    Drives the journal filter pills on the site.
                  </span>
                </div>
                <CharField
                  name="tags"
                  label="Tags"
                  max={240}
                  defaultValue={post.tags.join(", ")}
                  hint="Comma separated, up to eight. Also used in structured data."
                />
                <CharField
                  name="readTime"
                  label="Read time"
                  max={24}
                  defaultValue={post.readTime}
                  hint="Shown beside the date, e.g. “6 min read”."
                />
              </div>
            </section>
          </div>

          {/* ---------------------------------------------------------------
              SEO: how the post appears in search and when it is shared.
              --------------------------------------------------------------- */}
          <div
            role="tabpanel"
            id={`${tabsId}-panel-seo`}
            aria-labelledby={`${tabsId}-tab-seo`}
            hidden={tab !== "seo"}
            className="admin-grid"
          >
            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Search appearance</h3>
                  <p className="admin-h2-hint">
                    What search engines show: the blue title, the grey snippet, and the
                    page they should credit.
                  </p>
                </div>
              </div>

              <div className="admin-seo-grid">
                <div className="admin-grid">
                  <CharField
                    name="metaTitle"
                    label="Meta title"
                    max={255}
                    counterTarget={60}
                    value={metaTitle}
                    onChange={setMetaTitle}
                    error={errors.metaTitle}
                    hint="Leave empty to use the blog title. Around 60 characters fits a result."
                  />
                  <CharField
                    name="metaKeywords"
                    label="Meta keywords"
                    max={500}
                    value={metaKeywords}
                    onChange={setMetaKeywords}
                    hint="Comma separated. Left empty, no keywords tag is written."
                  />
                  <CharField
                    name="metaDescription"
                    label="Meta description"
                    max={500}
                    counterTarget={160}
                    multiline
                    rows={3}
                    value={metaDescription}
                    onChange={setMetaDescription}
                    error={errors.metaDescription}
                    hint="Leave empty to use the first 160 characters of the article."
                  />
                  <CharField
                    name="canonical"
                    label="Canonical URL"
                    max={400}
                    defaultValue={post.seo.canonical}
                    error={errors.canonical}
                    hint={`Leave empty to use ${slugUrl}`}
                  />
                </div>

                <div className="admin-social-preview">
                  <p className="admin-social-preview-label">Search result</p>
                  <div className="admin-serp">
                    <p className="admin-serp-url">
                      {slugUrl.replace(/^https?:\/\//, "")}
                    </p>
                    <p className="admin-serp-title">{metaTitle || title}</p>
                    <p className="admin-serp-desc">
                      {metaDescription || excerpt || "No description yet."}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Social sharing</h3>
                  <p className="admin-h2-hint">
                    The card that appears when this link is pasted into WhatsApp,
                    Facebook, LinkedIn or X.
                  </p>
                </div>
              </div>

              <div className="admin-seo-grid">
                <div className="admin-grid">
                  <CharField
                    name="ogTitle"
                    label="Share title"
                    max={70}
                    value={ogTitle}
                    onChange={setOgTitle}
                    hint="Falls back to the meta title."
                  />
                  <CharField
                    name="ogDescription"
                    label="Share description"
                    max={200}
                    multiline
                    rows={2}
                    value={ogDescription}
                    onChange={setOgDescription}
                    hint="Falls back to the meta description."
                  />
                  <ImageField
                    name="ogImage"
                    label="Share image"
                    images={images}
                    defaultValue={post.seo.ogImage}
                    hint="1200×630. Falls back to the featured image."
                  />
                </div>

                <div className="admin-social-preview">
                  <p className="admin-social-preview-label">Share preview</p>
                  <div className="admin-social-card">
                    {shareImage ? (
                      <Image
                        src={shareImage}
                        alt=""
                        width={600}
                        height={315}
                        style={{ objectFit: "cover", width: "100%", height: 150 }}
                      />
                    ) : (
                      <div className="admin-social-fallback">No share image</div>
                    )}
                    <div className="admin-social-body">
                      <p className="admin-social-domain">
                        {siteUrl.replace(/^https?:\/\//, "")}
                      </p>
                      <p className="admin-social-title">
                        {ogTitle || metaTitle || title}
                      </p>
                      <p className="admin-social-desc">
                        {ogDescription ||
                          metaDescription ||
                          excerpt ||
                          "No description yet."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Indexing</h3>
                  <p className="admin-h2-hint">
                    Whether crawlers may keep and follow this page, and what it tells
                    them it is.
                  </p>
                </div>
              </div>

              <div className="admin-seo-grid">
                <div className="admin-grid">
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      name="index"
                      value="true"
                      defaultChecked={post.seo.index}
                    />
                    <span>
                      Allow search engines to index this post
                      <br />
                      <span className="admin-muted" style={{ fontSize: 12 }}>
                        Off adds a noindex directive.
                      </span>
                    </span>
                  </label>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      name="follow"
                      value="true"
                      defaultChecked={post.seo.follow}
                    />
                    <span>Let crawlers follow links on this post</span>
                  </label>
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      name="inSitemap"
                      value="true"
                      defaultChecked={post.seo.inSitemap}
                    />
                    <span>Include this post in the sitemap</span>
                  </label>

                  <div className="admin-field">
                    <label className="admin-label" htmlFor="post-schema">
                      <span>Structured data type</span>
                    </label>
                    <select
                      id="post-schema"
                      name="schemaType"
                      className="admin-select"
                      defaultValue={post.seo.schemaType}
                    >
                      <option value="Article">Article</option>
                      <option value="BlogPosting">BlogPosting</option>
                      <option value="MedicalWebPage">MedicalWebPage</option>
                    </select>
                  </div>
                </div>

                <div>
                  <p className="admin-social-preview-label">Will emit</p>
                  <dl className="admin-kv">
                    <dt>Canonical</dt>
                    <dd className="admin-mono">
                      {canonical.startsWith("http")
                        ? canonical
                        : `${siteUrl}${canonical}`}
                    </dd>
                    <dt>Robots</dt>
                    <dd className="admin-mono">{robots}</dd>
                    <dt>JSON-LD</dt>
                    <dd className="admin-mono">{post.seo.schemaType}</dd>
                    <dt>Sitemap</dt>
                    <dd>
                      {post.seo.inSitemap && status === "published"
                        ? "Listed"
                        : "Not listed"}
                    </dd>
                  </dl>
                </div>
              </div>
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Checks</h3>
                  <p className="admin-h2-hint">
                    Housekeeping suggestions, not a ranking guarantee.
                  </p>
                </div>
              </div>

              <ul className="admin-check-list">
                {liveChecks.length ? (
                  liveChecks.map((check) => (
                    <li
                      key={`${check.field}-${check.message}`}
                      data-level={check.level}
                    >
                      <span className="admin-check-mark" aria-hidden="true">
                        {check.level === "warn" ? "!" : "i"}
                      </span>
                      <span>{check.message}</span>
                    </li>
                  ))
                ) : (
                  <li>
                    <span className="admin-check-mark" aria-hidden="true">
                      ✓
                    </span>
                    <span>Nothing flagged. Metadata and body are complete.</span>
                  </li>
                )}
              </ul>
            </section>
          </div>

          {/* ---------------------------------------------------------------
              Publishing: when this goes live, and the state it is in.
              --------------------------------------------------------------- */}
          <div
            role="tabpanel"
            id={`${tabsId}-panel-publishing`}
            aria-labelledby={`${tabsId}-tab-publishing`}
            hidden={tab !== "publishing"}
            className="admin-grid"
          >
            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Visibility</h3>
                  <p className="admin-h2-hint">
                    Choose who can see this post. Saving applies the change.
                  </p>
                </div>
              </div>

              <div className="admin-grid admin-grid--two">
                <div className="admin-field">
                  <label className="admin-label" htmlFor="post-status">
                    <span>Status</span>
                  </label>
                  <select
                    id="post-status"
                    name="status"
                    className="admin-select"
                    value={status}
                    onChange={(event) => {
                      setStatus(event.target.value as ContentStatus);
                      markDirty();
                    }}
                  >
                    <option value="draft">Draft — private</option>
                    <option value="published">Published — live</option>
                    <option value="scheduled">Scheduled — publish later</option>
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label" htmlFor="post-scheduled">
                    <span>Publish date</span>
                  </label>
                  <input
                    id="post-scheduled"
                    name="scheduledFor"
                    type="datetime-local"
                    className="admin-input"
                    value={scheduledFor}
                    onChange={(event) => {
                      setScheduledFor(event.target.value);
                      markDirty();
                    }}
                    disabled={status !== "scheduled"}
                    aria-invalid={errors.scheduledFor ? "true" : undefined}
                  />
                  {errors.scheduledFor ? (
                    <span className="admin-error">{errors.scheduledFor}</span>
                  ) : (
                    <span className="admin-hint">
                      {status === "scheduled"
                        ? "Stays hidden until this time."
                        : "Choose “Scheduled” to set a date."}
                    </span>
                  )}
                </div>
              </div>

              <p className="admin-publish-summary" role="status" aria-live="polite">
                {status === "published" ? (
                  <>
                    <strong>Saving publishes this post.</strong> It becomes the live
                    article at <span className="admin-mono">{slugUrl}</span> and joins
                    the sitemap.
                  </>
                ) : status === "scheduled" ? (
                  <>
                    <strong>Saving schedules this post.</strong>{" "}
                    {scheduledFor
                      ? `It goes public on ${new Date(scheduledFor).toLocaleString()}.`
                      : "Pick a date and time first."}
                  </>
                ) : (
                  <>
                    <strong>Saving keeps this post as a draft.</strong> Only signed-in
                    admins can open it — nothing is public and it stays out of the
                    sitemap.
                  </>
                )}
              </p>
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Timeline</h3>
                  <p className="admin-h2-hint">Where this post sits right now.</p>
                </div>
              </div>

              <dl className="admin-kv">
                <dt>Public URL</dt>
                <dd className="admin-mono">{slugUrl}</dd>
                <dt>Published</dt>
                <dd>
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleString()
                    : "Not published yet"}
                </dd>
                <dt>Created</dt>
                <dd>{new Date(post.createdAt).toLocaleString()}</dd>
                <dt>Last saved</dt>
                <dd>{new Date(post.updatedAt).toLocaleString()}</dd>
              </dl>
            </section>

            <section className="admin-section">
              <div className="admin-section-head">
                <div>
                  <h3 className="admin-h2">Preview</h3>
                  <p className="admin-h2-hint">
                    Opens the article as publishing renders it, with the real metadata
                    and structured data — safe to check before going live.
                  </p>
                </div>
              </div>

              <Link
                className="admin-btn admin-btn--ghost"
                href={`/admin/blogs/${post.id}/preview`}
                target="_blank"
                rel="noreferrer"
              >
                Open preview ↗
              </Link>
            </section>
          </div>
        </div>

        <footer className="admin-editor-foot">
          <span className="admin-editor-status" role="status" aria-live="polite">
            {state.message && !dirty
              ? state.message
              : dirty
                ? "Unsaved changes."
                : `Last saved ${new Date(post.updatedAt).toLocaleString()}`}
          </span>

          <div className="admin-editor-foot-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={requestClose}
            >
              Close
            </button>
            <SubmitButton pendingLabel="Saving…">{primaryLabel}</SubmitButton>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
