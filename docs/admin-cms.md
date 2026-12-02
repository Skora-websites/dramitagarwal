# Admin panel (CMS)

A self-contained content dashboard for the clinic site. It lives entirely under
`app/admin/**`, `components/admin/**`, `lib/admin/**`, `data/cms/**` and
`proxy.ts`; **no public page, component or stylesheet was changed to add it**.

## Getting in

1. Set a password for the server process:

   ```bash
   ADMIN_PASSWORD=your-strong-password   # .env.local for local work
   ```

2. Restart the dev server, then open `/admin`.
3. Sign in with `admin@noidaorthopedicclinic.com` and that password.

On first run the panel seeds every collection from the site's own content
modules (`lib/content.ts`, `lib/blog-content.ts`), so it opens with the real
clinic copy, the nine gallery slides and the five existing articles. The password
is hashed with scrypt on first boot — `ADMIN_PASSWORD` is only a bootstrap value,
and the plaintext is never written to disk.

Set `ADMIN_SECRET` if you want the session cookie signed with a key that is not
derived from the account file.

## Routes

| Route | What it does |
| --- | --- |
| `/admin/login` | Sign in. Rate-limited to 5 failed attempts per 10 minutes per IP (loopback is exempt outside production so back-to-back test runs are not locked out). |
| `/admin` | Dashboard: published/draft/scheduled counts, gallery state, recently updated posts, activity log, content needing attention. |
| `/admin/home` | Hero, about block, closing CTA, contact details, and the three featured articles for the home journal block. |
| `/admin/gallery` | Carousel slides: add, edit, reorder, hide, delete. |
| `/admin/blogs` | Searchable/filterable post list with duplicate and delete. **Editing happens in an overlay here**, not on another page. |
| `/admin/blogs/[id]` | Redirect only — sends the browser to `/admin/blogs?edit=<id>` so old links open the overlay. |
| `/admin/blogs/[id]/preview` | The article as published, with real `<head>` metadata and JSON-LD (opens in a new tab from the overlay). |
| `/admin/settings` | Site identity, logo/favicon, social links, default SEO, integrations. |
| `/admin/account` | Profile, password change, active sessions with revoke. |
| `/admin/[...rest]` | Any other `/admin/...` address calls `notFound()`, so it lands on `app/admin/not-found.tsx` inside the panel chrome rather than the public 404. |

## Data

JSON collections in `data/cms/`, written atomically (temp file + rename) and
serialised per file:

| File | Contents |
| --- | --- |
| `home.json` | Home page copy, images, CTAs, features` slugs |
| `gallery.json` | Carousel slides |
| `blogs.json` | Posts incl. rich HTML bodies and SEO fields |
| `settings.json` | Site settings and the WhatsApp number / Search Console token |
| `account.json` | Account with scrypt hash/salt, session records, cookie secret |
| `activity.json` | Last 40 administrative actions |

Uploads land in `public/admin-uploads/` (JPEG, PNG, WebP, AVIF, ≤ 5 MB).

### Schema changes

A JSON store cannot `ALTER TABLE`, so `migratePosts()` in `lib/admin/store.ts`
plays that role: every read passes the collection through it and it adds
whatever a record is missing — `contentHtml` (derived from the old blocks,
once) and `seo.metaKeywords` (defaulted to the post's tags) — then persists only
if something actually changed. Running it twice writes nothing the second time,
which is the JSON equivalent of `ADD COLUMN IF NOT EXISTS`.

## Security model

- The proxy (`proxy.ts`) verifies the session cookie's HMAC and expiry before a
  page renders, and adds `no-store`, `X-Frame-Options: DENY` and `nosniff` to
  admin responses.
- Pages call `requirePage()`; **every** Server Action calls `requireSession()` —
  actions are reachable by direct POST, so the UI hiding a control proves nothing.
- The session cookie is `httpOnly`, `SameSite=Lax`, and `Secure` in production.
  Sessions last seven days and are records on disk, so revoking one is immediate.
- Passwords are scrypt-hashed; changing one signs out every other session.
- All submitted text is length-capped and control-character-stripped; URLs must
  be `http(s)` or site-relative (`..` rejected); images must resolve to a path;
  slugs are validated and checked for uniqueness.
- Nothing secret is stored in this file any more: the panel holds no mailer or
  analytics credential. The two integrations it does hold (WhatsApp number,
  Search Console token) are public values that are meant to be rendered.
- Destructive actions (delete post, delete slide, revoke session) go through a
  confirm dialog, and unpublish is offered as the reversible alternative.

## The blog editor overlay

`components/admin/BlogEditorModal.tsx` is a native `<dialog>` opened with
`showModal()`, so the page behind it is inert, focus starts inside, and the card
sits in the top layer above the list.

- **Three tabs, no shared fields.** Each tab states its job in one line and
  groups its fields under headings:
  - **Content** — *Title and summary* (title, slug, excerpt), *Featured image*
    (image + alt), *Article body* (blocks), *Byline and filing* (author,
    category, tags, read time). Everything a reader sees.
  - **SEO** — *Search appearance* (meta title, meta description, canonical +
    SERP preview), *Social sharing* (share title/description/image + card
    preview), *Indexing* (index/follow/sitemap, structured-data type, what will
    be emitted), *Checks*. Nothing a reader sees.
  - **Publishing** — *Visibility* (status, publish date, and a plain sentence
    saying what saving will do), *Timeline* (URL, published, created, last
    saved), *Preview*.
- Panels are hidden, not unmounted, so every field keeps its value while you move
  between tabs. `[hidden]` is forced to `display: none` for the panels, because
  the utility classes they carry would otherwise override it and stack all three
  at once.
- Exactly one save control: the bar at the foot of the card, labelled for the
  selected workflow.
- The primary button follows the chosen workflow: **Save draft**, **Publish** or
  **Schedule**. Server validation errors switch to the tab that owns the first
  bad field and mark it `aria-invalid`.
- Escape and the ✕ both check for unsaved edits first. Chrome's `cancel` event
  is not cancelable, so the guard listens for `close` and re-opens the dialog with
  the warning rather than losing work.
- Tab is trapped inside the card (native dialogs only set initial focus), and
  closing returns focus to the button that opened it.

## SEO on posts

Each post carries a full metadata set: meta title, meta keywords and meta
description with live character counters (60 for the title, 160 for the
description — the counter turns red past the target but never blocks typing),
canonical, Open Graph title/description/image, index/follow switches, sitemap
inclusion and a structured-data type (Article, BlogPosting, MedicalWebPage).

The public page `app/blog/[slug]` uses them exactly like this:

| Field | On the page | When it is empty |
| --- | --- | --- |
| `seo.metaTitle` | `<title>` = meta title + `\| Dr. Amit Aggrawal` | the blog title is used |
| `seo.metaKeywords` | `<meta name="keywords">` | the tag is not written at all |
| `seo.metaDescription` | `<meta name="description">` | a 160-character plain-text excerpt of the summary or body |
| `seo.canonical` | canonical + `og:url` | `/blog/<slug>` |

Everything is HTML-escaped by React before it reaches the document, and the
JSON-LD block is serialised through `jsonLd()` in `lib/admin/sanitize.ts`, which
rewrites `<`, `>` and `&` as `<`, `>` and `&` so a headline can
never close the `<script>` it lives in.

`/admin/blogs/[id]/preview` emits the same metadata for real — check it with
`curl` or DevTools and you will see the `<title>`, description, canonical,
`og:*`, `twitter:*` and the JSON-LD block. Checks shown in the panel are
housekeeping suggestions; they are not a ranking score.

## Slugs

The slug field follows the title while it is untouched (lowercase, accents
stripped — `Café Crème` becomes `cafe-creme` — everything else folded to
hyphens) and stops following the moment it is edited by hand. Clearing the
field hands it back to the title. On the edit form the slug is prefilled and
therefore counts as hand-written: changing an old title never silently changes
a URL that may already be live. A slug already in use is refused with the free
alternative suggested, rather than quietly renamed.

## Rich paste

The article body is rich HTML. Pasting from Word, Google Docs or a web page is
handled by `components/admin/RichEditor.tsx`:

1. The `paste` event's `text/html` flavour is read first (plain text is used
   when there is none).
2. `lib/admin/rich-paste.ts` tidies it in the browser: allowlisted tags and
   inline styles kept, `mso-*` junk, `<o:p>`, conditional comments, notes,
   `<script>`, `<style>`, `<iframe>`, `<meta>`, `<link>` and every `on*`
   attribute dropped.
3. Remote images in the pasted fragment are fetched once by
   `rehostImageAction` and stored under `public/admin-uploads/`, so the article
   does not depend on someone else's server. A failed fetch keeps the original
   URL rather than dropping the picture.
4. The fragment is inserted at the caret with a `Range`, not
   `execCommand("insertHTML")` — the latter silently drops presentational
   attributes such as a table's `border-collapse`.

`lib/admin/sanitize.ts` is the authority. It runs in the save action and again
when a public page renders, so stored HTML is verified twice. Allowed: headings,
paragraphs, bold/italic/underline/strike, colours, alignment, font sizes,
links, lists (including `<ol start>`), tables (colspan/rowspan, borders,
padding), images and figures.

## Tests

`npm run test:blog` drives a real headless Edge over the DevTools protocol
(`tests/blog/`), against a dev server on `http://127.0.0.1:3010`. It covers the
three SEO fields and their fallbacks, XSS in metadata and in JSON-LD, the slug
rules, a genuine Ctrl+V paste of a Word-style draft (clipboard → editor →
save → public page), the sanitizer, image re-hosting, and the existing blog
CRUD including the duplicate-slug error. Fixtures are snapshotted and restored
when the run ends.

`npm run test:errors` (`tests/errors/`) covers the states a user hits when
something goes wrong: overlay field errors, a blocked pop-up, a rejected save, a
mismatched password, an expired session, the admin and public 404s.

Both suites must run against a **dev** server: posts written at runtime are not
in a production build's prerendered `[slug]` pages or its cached sitemap. They can
run one after the other on the same server, because loopback sign-ins are not
rate-limited outside production (`tests/blog/cdp.mjs` also takes a free DevTools
port and accepts `beforeunload` dialogs, so a half-edited admin form cannot stall
a run).

## Wiring the public site to the CMS

**Blog is wired.** `app/blog/page.tsx`, `app/blog/[slug]/page.tsx` and
`app/sitemap.ts` read the CMS through `lib/public/blogs.ts`, which returns
published posts only and re-sanitises the HTML. Nothing else on the public site
reads the CMS yet:

1. **Home page** — read `data/cms/home.json` in `app/page.tsx` and pass the
   fields into the existing sections as props.
3. **Gallery** — read `data/cms/gallery.json` for `GallerySection`'s slides.
4. **Sitemap / robots** — read the published posts' `seo.inSitemap` in
   `app/sitemap.ts`.

Tell me when you want that switch-over and I will do it as a separate change so
the live site can be reviewed on its own.
