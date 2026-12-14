# Production readiness audit

Audited and implemented 2026-12-02 against the running production build
(`next start`, port 3011). Every status below was produced by reading the code or
by a command in this repository; nothing is asserted without evidence.

```bash
npm run build                    # production build
npx next start -p 3011
npm run seo:check                # 115 crawler/header/page checks
npm run seo:csp                  # 18 browser checks, CSP violations
npm run check:quality            # accessibility, responsive, link audit
npm run test:errors              # 42 browser checks (works against next start)
npm run test:blog                # 58 browser checks (dev server only)
npm audit --omit=dev             # dependency vulnerabilities
node scripts/perf/measure.mjs    # mobile Core Web Vitals under 4× CPU / slow 4G
```

## 1. What the product is

| Question | Answer | Evidence |
| --- | --- | --- |
| Product | Public website for a single orthopaedic practice — Noida Orthopaedic Clinic, Dr. Amit Aggrawal, Sector 26, Noida | `lib/content.ts` |
| Stack | Next.js 16.4.6 App Router, React 19, TypeScript, plain CSS, no UI framework | `package.json` |
| Backend | Node process (`next start`); Server Actions; JSON collections on disk | `lib/admin/store.ts` |
| Users | (1) Patients and prospective patients reading the site; (2) clinic staff using `/admin` | `app/**` |
| Integrations | WhatsApp click-to-chat (appointment hand-off), Google Maps and social links (outbound only) | `components/AppointmentModal.tsx`, `lib/content.ts` |
| Payments | None. No online fee, deposit or subscription | no payment code, no processor |
| Analytics / ads | None installed | `grep` for tag/analytics/pixel scripts: no matches |
| Cookies | One, staff-only: `noc_admin_session` | `lib/admin/actions.ts` |
| Deployment | nginx → `127.0.0.1:3011`, TLS at the proxy, writable app directory required for the CMS | `README.md`, `docs/server/nginx-noida.conf` |

Because the deployment is a **clinic** for **patients in India**, the applicable
privacy framework is India's Digital Personal Data Protection Act, 2023, with
GDPR assessed and mostly not engaged (see §5).

## 2. Audit matrix

Statuses: **PASS** (implemented and verified) · **PARTIAL** · **FAIL** (fixed in
this change unless stated) · **N/A** · **NEEDS REVIEW** (needs the owner or
counsel).

### UX, interface and content

| Requirement | Status | Evidence / what was done |
| --- | --- | --- |
| One visual system (type, colour, spacing, controls) | PASS | Token-based CSS in `app/arden.css`; admin has its own `app/admin/admin.css` so the panel cannot inherit marketing styles |
| Clear choice structure, progressive disclosure | PASS | Single primary path (Book appointment) repeated in nav, hero, CTA band and article CTA; admin splits content into Home / Gallery / Blogs / Settings / Account |
| Target sizes (WCAG 2.2 AA 2.5.8) | **FAIL → fixed** | Carousel slats were 10 px wide and the CTA contact links 17 px tall at 320 px. Slat width raised to 24 px, links given a 24 px minimum height, both re-verified by `check:quality` |
| Text contrast (WCAG 1.4.3) | **FAIL → fixed** | Review-card role text measured **1.15:1** on the near-white card (`#cdcdcd` on `#fdfeff`). Now `#4a5563`; audit reports no remaining failures |
| Heading structure | **FAIL → fixed** | Home jumped `h2 → h6` ("Care Included") and the footer started at `h3`. Service cards now use `h3`/`h4`, footer columns `h2` |
| Keyboard focus visible | PASS | `:focus-visible` rules across public and admin surfaces; verified by tabbing through every page in `check:quality` |
| Feedback and completion states | PASS | Appointment overlay validates inline, explains blocked pop-ups and keeps entered data (`test:errors` A1–A18) |
| Error recovery in the panel | PASS | Field-level errors, focus to the first invalid field, unsaved-changes guard (`components/admin/useDirty.ts`) |
| Mobile responsive behaviour | PASS | No horizontal overflow at 320 px on any page; 1-slide carousel below its breakpoint (`carousel-squeeze.tsx`) |
| Mobile Core Web Vitals | PASS | `/`: FCP/LCP **1.39 s**, CLS **0**, 278 KB transferred, TBT 553 ms under 4× CPU + slow 4G (`scripts/perf/measure.mjs`) |
| Copy quality | PARTIAL | Public pages read clean; the two policy pages are new and marked for owner/legal review before launch |

### Website readiness

| Requirement | Status | Evidence |
| --- | --- | --- |
| Unique, descriptive titles | PASS | `app/layout.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx` (`generateMetadata`), plus per-page titles for the policies |
| Social preview (Open Graph / Twitter) | **PARTIAL → fixed** | It advertised a portrait photo (880×1184) as a `summary_large_image`. Now `app/opengraph-image.tsx` paints a real **1200×630** card; `og:image:width/height`, `twitter:image` and `twitter:image:alt` all present in the rendered HTML |
| Favicon and app icons | PASS | `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png` all 200 |
| Canonical URLs | PASS | Every sitemap URL matches its `<link rel=canonical>` (seo:check) |
| Structured data | PASS | `Physician` + `MedicalClinic` JSON-LD in `app/layout.tsx`; article JSON-LD per post |
| Sitemap | **PARTIAL → fixed** | Now also lists `/privacy` and `/terms`; still excludes admin, uses real content dates |
| robots.txt | PASS | Allow-all, sitemap referenced, admin excluded by `noindex` + `X-Robots-Tag` instead of Disallow |
| 404 handling | PASS | Branded page, real 404 status, no redirect; admin 404 separate (`app/admin/not-found.tsx`) |
| Broken links | PASS | 9 internal targets resolve; 6 external destinations reachable by the visitor, none embedded |
| Contact details in the footer | **PARTIAL → fixed** | Phone, email, WhatsApp, address and hours were there; **Privacy** and **Terms** were not. Legal column added |
| Forms: validation, spam, delivery | PASS (with a caveat) | The appointment form never posts to the server — it opens WhatsApp — so there is no server-side spam surface. Validation is client-side by design and re-checks every field; `test:errors` drives it. Caveat: WhatsApp is the delivery channel, so the clinic's WhatsApp availability is the real SLA |
| Thank-you / completion state | PASS | The overlay confirms the hand-off, explains a blocked pop-up and offers a direct link |
| Privacy policy | **FAIL → implemented** | `app/privacy/page.tsx` — describes what the site actually does |
| Terms of use | **FAIL → implemented** | `app/terms/page.tsx` — includes the medical disclaimer, appointment semantics, IP, liability, governing law |
| Analytics | **N/A by decision** | No analytics, no consent banner, nothing to configure. Rationale and the conditions for adding one are in §5 |
| Image alt text | PASS | Audit reports no missing or unhelpful alt text on any page |
| Indexability of private routes | PASS | `/admin/**` 307→login, `noindex` metadata + `X-Robots-Tag`, real session check per page and per action |

### Security and abuse

| Requirement | Status | Evidence |
| --- | --- | --- |
| Authentication | PASS | scrypt-hashed passwords, signed httpOnly session cookie (7-day expiry), server-side session records so revocation is immediate |
| Authorisation on every operation | PASS | `requirePage()` per page, `requireSession()` per Server Action — actions are reachable by direct POST, so the action itself checks |
| Rate limiting | PARTIAL | Login is limited to 5 failures per 10 min per IP (verified: the 6th attempt is refused even with the right password). No other endpoint accepts writes, so there is nothing else to limit; if an email or CRM endpoint is added it needs the same treatment |
| Input validation | PASS | Length caps, control-character stripping, URL scheme allowlist, slug rules, image type + size allowlist (`lib/admin/validate.ts`, `lib/admin/actions.ts`) |
| Output encoding / XSS | PASS | Sanitised article HTML (`sanitize-html`), JSON-LD escaped via `jsonLd()`, React escaping everywhere else; covered by `test:blog` A12/A13 |
| Uploads | PASS | JPEG/PNG/WebP/AVIF only, 5 MB cap, random filenames, served from `/admin-uploads` |
| Secrets | PASS | No credentials in the repo; `.env*`, `data/cms/`, `public/admin-uploads/` are gitignored; `ADMIN_PASSWORD` is a bootstrap value and is hashed on first boot |
| Security headers | PASS | HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`, production CSP; `X-Powered-By` removed |
| Dependency risk | PASS | `npm audit --omit=dev`: **0 vulnerabilities** (9 packages, all MIT except TypeScript's Apache-2.0) |
| Error detail leakage | PASS | Branded error boundaries (`app/error.tsx`, `app/global-error.tsx`, `app/admin/error.tsx`) show no stack traces; admin actions return field-level messages |
| Cost controls | N/A | No metered third-party API, no AI call, no payment. The only recurring cost is hosting |
| CAPTCHA / bot challenges | N/A | No public server-side submission to protect. Revisit if a contact endpoint is added |

### Accessibility

| Requirement | Status | Evidence |
| --- | --- | --- |
| Semantic HTML, landmarks, `lang` | PASS | `main`, `header`, `nav[aria-label]`, `footer`, `html lang="en-IN"` |
| Labels and accessible names | PASS | Every control on every page is named (modal fields, carousel tabs with `aria-label`, icon-only buttons) |
| Keyboard operation | PASS | Skip link, tab order, Escape closes the overlay, focus moves to the first invalid field |
| Screen-reader announcements | PASS (checked by test, not by a real screen reader) | `role="alert"` field errors, `aria-live` save status in the panel |
| Reduced motion | PASS | `prefers-reduced-motion` disables the reveal/burn effects |
| Full WCAG 2.2 AA conformance | **NEEDS REVIEW** | Automated checks pass; a manual keyboard + screen-reader pass (NVDA/VoiceOver) on the home page, an article and the overlay has not been recorded and should happen before launch |

## 3. Changes made in this change-set

| File | What and why |
| --- | --- |
| `app/privacy/page.tsx`, `app/terms/page.tsx`, `components/legal/*` | The two policies, written from the code's actual behaviour (no analytics, WhatsApp hand-off, staff-only cookie) |
| `components/FooterHalftone.tsx` | Legal column so both policies are reachable from every page; footer headings `h3 → h2` |
| `app/sitemap.ts` | Policies listed with low priority |
| `app/opengraph-image.tsx` | Real 1200×630 share card; `app/layout.tsx` stops advertising a portrait photo |
| `app/arden.css` | Review-card contrast fix, 24 px CTA contact targets |
| `components/arden/GallerySection.tsx` | Carousel slats 10 px → 24 px (target size) |
| `components/arden/ServicesSection.tsx` | `h3`/`h4` heading order, card title is a real heading |
| `scripts/quality/audit.mjs`, `package.json` | New `check:quality`: alt text, names, labels, headings, target sizes, contrast, focus visibility, overflow at 320 px, dead internal links |
| `lib/admin/types.ts`, `store.ts`, `actions.ts`, `SettingsForm.tsx`, `app/admin/settings/page.tsx` | Removed two dead controls (Google Analytics id, SMTP password — nothing reads them, no mailer exists) and wired the Search Console token into `metadata.verification` so the remaining one does something |
| `docs/production-readiness.md` | This document |

## 4. What was already in place and was left alone

SEO/server hardening, CSP, 404s, session handling, sanitisation, upload limits,
the admin CMS, the blog editor, the appointment overlay and the existing test
suites were all verified rather than rewritten. See
`docs/seo/server-config-audit.md` for the crawler/header audit and
`docs/admin-cms.md` for the panel.

## 5. Privacy and legal assessment

**Jurisdiction.** The clinic is in Noida, Uttar Pradesh, India; its patients are
in India. India's Digital Personal Data Protection Act, 2023 (DPDP Act) and the
Digital Personal Data Protection Rules, 2025 are the primary framework.

**GDPR.** Not engaged for the clinic's normal operation: no EU establishment, no
targeted offering to EU data subjects (no EU marketing, no EU pricing, no
language targeting) and no monitoring behaviour there — the site sets no
tracking technology at all. An EU resident who chooses to send a WhatsApp
enquiry is still handled by the clinic as a patient; the DPDP-compliant controls
below apply. **Re-assess if** EU advertising, an EU-language version, or any
analytics/retargeting is added.

**Lawful basis / authorisation.** Consent, given by choosing to send the
appointment message; plus the Act's recognised legitimate uses for security and
for medical-record obligations. A privacy notice does not create a basis by
itself, which is why the notice describes the act (sending the message) that
constitutes consent.

**Data minimisation.** The site collects nothing server-side. The form asks for a
name, phone and optional date/slot/notes; the WhatsApp route means the clinic
does not receive anything the patient has not reviewed and sent.

**Cookies.** One staff-only cookie, strictly necessary for the panel. No
consent mechanism is required because no non-essential cookie, pixel or storage
exists. If analytics is ever added, it is the feature that must bring its own
consent banner, must not start before consent, and must be described in the
privacy notice in the same change.

**Analytics decision (deliberate).** No analytics is installed. Measurement is
served instead by server logs and by Search Console. Nothing to consent to beats
a banner asking for permission to profile patients reading about surgery.

**Third parties.** WhatsApp/Meta (message transport, may process outside India),
the hosting provider (server + logs), and outbound links to Google Maps,
Facebook, Instagram and YouTube (no embedding, so they receive nothing unless
clicked). No payment processor.

**Retention.** Sessions expire in 7 days; the panel keeps the last 40
administrative actions; server logs are kept only as long as needed for security
and fault-finding; appointment messages are deleted once the enquiry is
resolved; patient records follow the clinic's medical-record obligations.

**Rights and grievance.** Access, correction, erasure and consent withdrawal are
handled through the clinic's published phone and email. The notice names the Data
Protection Board of India as the escalation route.

### NEEDS REVIEW — requires the owner or counsel

1. **Legal entity name and registration** of the clinic business, and the named
   **data protection / grievance contact**, to replace the provisional wording in
   the privacy notice. The DPDP Act expects a published contact for grievances.
2. **Hosting provider name and its data-processing terms**, plus where the server
   and logs physically sit (India or elsewhere). International transfer wording
   in the notice depends on this answer.
3. **Retention period** the clinic will actually honour for WhatsApp enquiries
   and for appointment records — the notice states the principle, not a number.
4. **Terms of use review** by counsel: liability wording, governing law and
   jurisdiction, and whether any consumer-protection wording is needed for
   patients outside Uttar Pradesh.
5. **Image licensing evidence** for `public/images/stock/*` (15 files). No
   licence, invoice or attribution record exists in the repository. Do not launch
   on the assumption that they are free for commercial use — either obtain the
   receipts or replace them.
6. **Font licence**: Archivo Black is licensed under the SIL Open Font
   Licence 1.1 and is self-hosted by `next/font`. Keep the licence notice with
   the asset if the built files are ever redistributed.
7. **Medical advertising rules**: claims ("18+ years", "2 gold medals",
   fellowships, review quotations) must be accurate and compliant with the
   Indian Medical Council / NMC advertising norms for registered practitioners.
   The site currently repeats content the clinic supplied; the owner should
   confirm each claim is documentary.
8. **Accessibility sign-off** after a manual keyboard and screen-reader pass.

### Incident response (runbook, not a compliance guarantee)

1. **Notice** — anyone who notices odd behaviour (a login alert, a defaced page,
   a data exposure report) tells the clinic owner and the site's technical
   contact immediately; do not wait for confirmation.
2. **Contain** — rotate `ADMIN_PASSWORD`/`ADMIN_SECRET`, sign out all sessions
   from `/admin/account`, and if the server is suspected, stop the Node process
   (`pm2 stop clinic`). Keep the disk as it is.
3. **Preserve evidence** — copy `data/cms/activity.json` (administrative trail),
   the nginx and app logs, and the current `data/cms/` state before changing
   anything.
4. **Assess** — which records were reachable, whose data they were, whether the
   panel or the WhatsApp account was involved.
5. **Notify** — the DPDP Act requires notifying the Data Protection Board of
   India and affected data principals of a personal-data breach; consult counsel
   on the wording and timing. Do not delay notification while investigating.
6. **Remediate** — close the entry point, then re-run `npm audit`, the test
   suites and `check:quality`.
7. **Learn** — record what happened in `docs/` and change the process that let it
   happen.

## 6. Go-live checklist

1. `npm ci && npm run build` on the server, then `pm2 restart clinic`.
2. Environment: `ADMIN_PASSWORD` (strong), optional `ADMIN_SECRET`, optional
   `NEXT_PUBLIC_SITE_URL`. Nothing else is read.
3. Ensure the app directory is writable (`data/cms/`, `public/admin-uploads/`)
   and that both are **not** served from a static root.
4. Put the vhost from `docs/server/nginx-noida.conf` in place; TLS on the apex
   host; `client_max_body_size` ≥ 6 MB for image uploads.
5. Sign in at `/admin`, change the password, and confirm the account shows the
   session you expect.
6. Run against the live host:
   `node scripts/seo/validate.mjs https://sportswaladoctor.com`,
   `node scripts/seo/csp-check.mjs https://sportswaladoctor.com`,
   `node scripts/quality/audit.mjs https://sportswaladoctor.com`,
   `node scripts/seo/audit-meta.mjs https://sportswaladoctor.com`,
   `node scripts/seo/crawl-links.mjs https://sportswaladoctor.com`.
7. Submit `sitemap.xml` in Search Console; paste the verification token into
   `/admin/settings` and redeploy so the meta tag is emitted.
8. Confirm the WhatsApp number in `/admin/settings` is the one the clinic
   actually answers.

### Blockers before release

- Legal entity name, grievance contact and hosting-provider details in the
  privacy notice (§5, items 1–2).
- Retention period the clinic will honour (§5, item 3).
- Image licensing evidence for the 15 stock photographs (§5, item 5).
- Counsel review of the terms (§5, item 4).

## 7. Launch audit — 14 December 2026

Re-run against the dev server (`next dev -p 3124`), read-only scripts only:
`node scripts/seo/audit-meta.mjs`, `node scripts/seo/crawl-links.mjs`,
`node tests/launch-check.mjs`. Every line below is a response this audit saw.

### Fixed in this pass

| Problem found | Fix | Verified by |
| --- | --- | --- |
| The root layout set a site-wide canonical `/`, so `/admin/login` and the 404 page both claimed to be the home page | Removed from the layout; every public page names its own canonical | `/does-not-exist` and `/admin/login` now emit no canonical |
| `/privacy` and `/terms` inherited the home page's `og:title`, `og:description` and `og:url` | Each page sets its own Open Graph block; the layout keeps only type/siteName/locale | Audit shows page-specific og fields on both |
| `/blog` had no `og:image` or `twitter:image` | Every public page names the 1200×630 share card explicitly | Share image present on `/`, `/blog`, policies and articles |
| The share image URL depended on the request host | Absolute `${SITE_URL}/opengraph-image` | `og:image` is `https://sportswaladoctor.com/opengraph-image` |
| Article `og:image:width/height` claimed 1200×630 for files that are 1600×899 | Post cards declare url and alt only | No false dimensions in the markup |
| Sitemap listed `https://…/` while the canonical was `https://…` | Sitemap home URL matches the canonical exactly | Every sitemap URL matches its canonical (10/10) |
| A truncated meta description ended mid-word ("…the first season back re") | Rewritten to a complete sentence (127 characters) | Article `<meta name="description">` |
| A leftover "Untitled article" draft from testing | Removed | `data/cms/blogs.json` holds six published posts, no drafts |
| No web app manifest, no theme colour | Added `app/manifest.ts` and a `viewport` theme colour | `/manifest.webmanifest` 200, `<link rel="manifest">` and `<meta name="theme-color">` in the head |
| The blog listing had no structured data of its own | Added `Blog` JSON-LD with its published posts | `"@type":"Blog"` on `/blog` |

### Confirmed working

- Icons: `/favicon.ico` (16/32/48 ICO), `/icon.png` (512×512), `/apple-icon.png`
  (180×180) all return 200 with an image content type.
- Titles and descriptions: unique on `/`, `/blog`, `/privacy`, `/terms` and every
  article; article titles follow the CMS meta title.
- Robots: allow-all, `Sitemap:` line, `/admin` kept out of the sitemap and
  protected by a session check plus `noindex` and `X-Robots-Tag`.
- Status codes: `/blog/` 308→`/blog`, `/index.html` 404, unknown routes 404 with
  a branded page and no canonical.
- Internal links: 13 targets across the four public pages, all 200, none with an
  empty accessible name.
- Headings: one `h1` per page, no skipped levels.
- Images: no `<img>` without an `alt` attribute on any public page.
- Appointment form: empty and invalid submits show field errors and move focus,
  a valid submit opens exactly one WhatsApp hand-off to the clinic number and
  keeps no data. There is no server-side form, so no spam or double-post surface.
- Analytics: none installed; the privacy notice matches.

### Needs a human before launch

1. Confirm the WhatsApp number, phone, email, address and hours are the ones the
   clinic answers (all are read from `/admin/settings`).
2. Legal entity name, grievance contact and hosting provider in the privacy
   notice; counsel review of the terms.
3. Image licensing evidence for the stock photographs.
4. Search Console verification token in `/admin/settings`, then redeploy, then
   submit `sitemap.xml`.
5. Share previews can only be confirmed on the live host: run
   `audit-meta.mjs https://sportswaladoctor.com` after deploy and paste a page
   into WhatsApp and X. Nothing in this audit proves how a network renders it.
6. Run the full suites against the production build:
   `npm run seo:check`, `npm run seo:csp`, `npm run check:quality`,
   `npm run test:errors`.
