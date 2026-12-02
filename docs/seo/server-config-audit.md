# Technical SEO, crawler and server-config audit

Measured against the running production build (`next start`, port 3011) and the
live host, on 2026-12-01. Every claim below was produced by a command in this
repository; nothing is assumed.

```bash
npm run build && npx next start -p 3011
npm run seo:check     # 109 crawler/header/consistency checks
npm run seo:csp       # 11 browser checks, CSP violations counted
```

Last run: **109/109** and **11/11**, **0** CSP violations.

---

## 1. Environment (facts, not assumptions)

| Question | Answer | Evidence |
| --- | --- | --- |
| Framework / rendering | Next.js 16.4.6, App Router, React 19, SSR + ISR | `package.json`, `.next` build output |
| Backend | Node process (`next start`); Server Actions; JSON files on disk under `data/cms/` | `lib/admin/store.ts` |
| Web server | **nginx** in front (Apache/LiteSpeed not in the request path) | `Server: nginx` in live response headers |
| App model | Server-rendered site with a disk-backed CMS, not a static export | `next.config.ts`, `proxy.ts` |
| Production domain | `https://noidaorthopedicclinic.com` (apex) | `lib/site.ts`; live 200 over HTTPS |
| `www` variant | **Does not resolve** (curl: 000, no DNS/cert) | live check |
| Booking flow | **Overlay form in the page** → prefilled WhatsApp message. No booking page, no PHP | `components/AppointmentModal*.tsx`, `lib/appointment.ts` |
| Public root | `public/` is the only tree the Node server exposes | `/package.json`, `/.env.local`, `/data/cms/blogs.json` all 404 |
| Admin routes | `/admin/**` behind `proxy.ts` session check, 307 → `/admin/login` | live check |
| API routes | **None left** (`app/api/` is empty; the old `/api/admin/*` handlers were removed) | `find app/api` |
| Existing crawler files | `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/llm.txt/route.ts` | build output |
| Existing headers | None from the app before this work; the PHP app on the host already sent HSTS + CSP via nginx | live `curl -I` |
| Existing `.htaccess` | Present, but unreachable: the request never reaches Apache | `Server: nginx` |

**Consequence.** Server-level directives for this app belong in two places, and
neither is `.htaccess`:

1. **In the repo** — `next.config.ts` (headers, caching, `poweredByHeader`) and
   the App Router files (`robots`, `sitemap`, `llms.txt`, `not-found`). This is
   the only layer that can apply a header to a Node-rendered response.
2. **In the hosting panel / vhost** — TLS, HTTP→HTTPS, `proxy_pass`, and the
   PHP fallback. Reference file: `docs/server/nginx-noida.conf`.

---

## 2. Audit table

| File / config | Purpose | Status | Problem found | Change made | Risk if done wrong |
| --- | --- | --- | --- | --- | --- |
| `app/robots.ts` → `/robots.txt` | Crawler policy | **PARTIAL** | Disallowed `/admin` and a `/api/` that no longer exists. A Disallow stops crawlers reading the `noindex` on those pages, so the panel relied on the wrong control. | Allow-all policy, AI crawlers included (owner's choice); no `/api` rule; sitemap URL kept | Blocking `/` or `/_next/` would deindex the site or break rendering |
| `app/sitemap.ts` → `/sitemap.xml` | Indexable URLs | **PARTIAL** | `lastModified: new Date()` reported the build time for `/` and `/blog`, so every deploy claimed both pages changed | Real content dates: newest post for the index pages, publish date per article | Fake `lastmod` trains crawlers to ignore the field |
| `lib/llms.ts` → `/llms.txt`, `/llm.txt` | AI-readable summary | **FAIL** | Linked `#procedures` and `#appointment`, neither of which exists in the DOM; claimed "blog launches" (5 articles live); said the site is "a single page"; listed PRP care, which `ServicesSection` does not render | Rewritten and generated from the CMS: real anchors, real articles, `## Optional` section, no invented claims | Dead anchors waste agent fetches and misdescribe the clinic |
| `next.config.ts` | Headers, caching, fingerprint | **FAIL** | No security headers from the app; `X-Powered-By: Next.js`; no `Cache-Control` for `/images/`; no HTTP-level `noindex` on `/admin` | HSTS, nosniff, Referrer-Policy, Permissions-Policy, XFO `DENY`, prod-only CSP; `poweredByHeader: false`; `minimumCacheTTL` 1 day; `/images/` and crawler-file caching; `X-Robots-Tag` + `no-store` on `/admin` | A wrong CSP breaks fonts, styles or the admin; HSTS with `includeSubDomains` would strand any non-HTTPS subdomain |
| `app/not-found.tsx` | 404 handling | **FAIL** | No custom 404 — visitors got the unstyled framework page (correct status, wrong site) | Branded 404, `noindex`, still returns **404** (not a redirect to `/`) | Redirecting errors to the homepage makes Google treat them as soft 404s |
| `.htaccess` | Apache/LiteSpeed docroot rules | **PARTIAL** | `ErrorDocument 404 /404.html` pointed at a file that does not exist; `DirectoryIndex index.html` irrelevant; no protection for `.env`/`.git`/`data/` if a static vhost ever exposed the repo | Rewritten and scoped: no SPA fallback, no directory listing, `RedirectMatch 404` for `.git`/`.env`/`data`/`docs`/`node_modules`, MIME types, compression, caching, matching headers, `-MultiViews` | `.htaccess` is never read for proxied app requests; it only matters for a directly served PHP/static root |
| `app/llm.txt/route.ts`, `app/llms.txt/route.ts` | Serve the text file | **PARTIAL** | `force-static` froze the module-level string at first evaluation — new CMS articles would never appear | Routes call `getLlmsTxt()` per request with `revalidate = 3600` | A stale AI summary contradicts the live site |
| `docs/server/nginx-noida.conf` | Vhost reference | **NEEDS ACCESS** | No vhost in the repo to inspect; host behaviour known only from response headers | Reference config written: HTTP→HTTPS, ACME exception, proxy to `127.0.0.1:3011`, `_next/static` caching, `client_max_body_size` for admin uploads. No PHP block: nothing is served by PHP | Reloading an untested vhost takes the site down |
| Canonical host / `www` | Redirect | **NEEDS ACCESS** | `www` has no DNS record or certificate; nothing to redirect. A `www → apex` rule would be dead code that implies support | Not added; documented instead | Enabling a redirect for a hostname without a cert = connection error |
| `security.txt` | Vulnerability reporting | **NOT APPLICABLE (needs input)** | No monitored security contact exists in the project | **Not created.** An invented address is worse than no file | Publishing an unmonitored contact is a false promise |
| `manifest.webmanifest` | PWA install | **NOT APPLICABLE** | No installable-app requirement, no service worker | Not created | A manifest without a service worker promises an app that does not exist |
| `ads.txt` | Ad inventory | **NOT APPLICABLE** | No advertising partners or seller IDs | Not created | Invented seller entries are invalid and can break ad serving |
| `humans.txt` | Team credits | **NOT APPLICABLE** | Optional convention with no benefit here | Not created | — |
| Favicons / app icons | Browser icons | **PASS** | `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png` exist and return 200 | Verified only | — |
| Indexing metadata | Page-level robots + canonical | **PASS** | — | Verified per sitemap URL: canonical matches, no stray `noindex` | — |
| Private route protection | Real access control | **PASS** | — | Verified: `/admin` → 307 to login; CMS pages re-check the session server-side | Never rely on robots.txt here |
| Directory listing | — | **N/A** | Node serves `public/` only, no index | — | — |
| Compression | gzip/brotli | **PARTIAL** | `next start` gzips (52 KB → 11.5 KB); brotli is not emitted by Next | Documented; brotli belongs at the nginx/CDN layer | Double compression if both layers do it |

---

## 3. The shipped policy, and why

**CSP** (production only — `next dev` uses eval-based maps and would log a
violation on every recompile):

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self';
frame-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';
object-src 'none'; upgrade-insecure-requests
```

- `'unsafe-inline'` for scripts is required by the App Router's inlined bootstrap
  and RSC payload. Removing it needs a nonce pipeline through middleware.
- `'unsafe-inline'` for styles is required because the hero, burn and reveal
  effects write element styles at runtime.
- `img-src https:` is deliberate: an article may reference an image the editor
  did not re-host.
- `frame-ancestors 'none'` matches `X-Frame-Options: DENY`. The site is not
  embedded anywhere.
- No `unsafe-eval`, no wildcard script/style origins.

**HSTS** is `max-age=31536000` with **no** `includeSubDomains` and **no**
`preload`: apex is the only host with a certificate, and `preload` is a
one-way submission.

**AI crawlers** — allowed, per the owner. Nothing is disallowed, so `GPTBot`,
`ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`, `Google-Extended` and `CCBot` are
all treated the same as Googlebot. `llms.txt` exists as an orientation aid, not
as a ranking or citation guarantee.

**`/admin` is not disallowed in robots.txt.** The pages carry `noindex` (metadata)
and the response carries `X-Robots-Tag: noindex, nofollow, noarchive`, which a
crawler can only obey if it is allowed to fetch the page. Access control is the
session check in `proxy.ts`, and every CMS page and Server Action re-checks it.

---

## 4. Cross-file consistency, verified

| Relationship | Check | Result |
| --- | --- | --- |
| robots.txt → sitemap | Absolute canonical URL present | ✅ |
| robots.txt → CSS/JS | `/_next/` not disallowed | ✅ |
| sitemap → canonical tags | Every `<loc>` matches that page's `<link rel=canonical>` | ✅ 7/7 |
| sitemap → indexability | No `<loc>` carries `noindex` | ✅ |
| sitemap → private routes | No `/admin`, no `/api` | ✅ |
| llms.txt → real pages | Every link returns 200 | ✅ 20/20 |
| llms.txt → anchors | Every `#fragment` (12 of the 20 links) exists as an `id` in the target page | ✅ |
| Crawler files → content type | `text/plain`, `application/xml` | ✅ |
| 404 → status code | Unknown page **404** + branded page + `noindex` | ✅ |
| Missing asset → status | `_next` chunk 404 `text/plain`, image 404, never 200 HTML | ✅ |
| Headers → no duplication | Single copy of each, `set` semantics | ✅ |

---

## 5. Files created / modified

Created:

- `app/not-found.tsx` — branded 404, correct status, `noindex`.
- `components/AppointmentModalHost.tsx`, `components/ui/BookLink.tsx`,
  `lib/appointment.ts` — one appointment overlay for the whole site. Every CTA
  (hero, navbar, service cards, article, closing band, footer) now dispatches a
  single `clinic:book` event instead of linking to the retired `/booking.php`;
  the links fall back to the clinic's phone number without JavaScript.
- `docs/server/nginx-noida.conf` — reference vhost (not installed).
- `scripts/seo/validate.mjs`, `scripts/seo/csp-check.mjs` — reproducible checks.
- `docs/seo/server-config-audit.md` — this report.

Modified:

- `next.config.ts` — security headers, prod CSP, caching, `poweredByHeader: false`.
- `app/robots.ts` — corrected policy, AI crawlers allowed.
- `app/sitemap.ts` — real `lastModified`.
- `lib/llms.ts`, `app/llms.txt/route.ts`, `app/llm.txt/route.ts` — accurate,
  CMS-generated, real anchors.
- `.htaccess` — corrected, scoped, no dead `ErrorDocument`, protections added.
- `README.md`, `package.json` — deploy truth + `seo:check` / `seo:csp` scripts.
- `components/{Hero,Navbar,FooterHalftone}.tsx`, `components/arden/ServicesSection.tsx`,
  `app/blog/[slug]/page.tsx`, `components/ui/{cta-band,halftone-wordmark-footer}.tsx`
  — appointment CTAs open the overlay; no `booking.php` link remains anywhere in
  `app/`, `components/`, `lib/` or `data/`.
- `lib/admin/{types,store,actions}.ts`, `components/admin/{SettingsForm,HomeForm}.tsx`
  — the unused `bookingUrl` setting is gone, and the two dead home CTA href seeds
  are empty with hints that the buttons open the overlay.

---

## 6. Still requires hosting-panel access

1. **Reverse proxy** — `/` → `127.0.0.1:3011`. Nothing needs to bypass the app:
   the booking flow is an in-page overlay that hands off to WhatsApp.
   (`docs/server/nginx-noida.conf`)
2. **TLS renewal + HTTP→HTTPS** — already working on the host; verify the ACME
   exception survives any copy of the snippet.
3. **`ADMIN_PASSWORD`** in the server environment, not in the repo.
4. **Node process supervision** — PM2/systemd, bound to localhost only.
5. **`www` DNS** — either add an A record + certificate and then a 301 to apex,
   or leave it absent (current state). Do not half-configure it.
6. **Brotli** at the nginx layer if wanted; the app gzips already.

---

## 7. Known limitations and risks

- **No booking page exists, by design.** Every appointment control opens the
  same overlay (`components/AppointmentModalHost.tsx`) and submits to WhatsApp;
  a `/booking.php` request is now a genuine 404 rather than a link target. The
  overlay links degrade to the clinic's phone number when JavaScript is off.
- **CSP keeps `'unsafe-inline'`** for scripts and styles. It stops injected
  remote scripts and frames, but not all XSS. A nonce pipeline is the next step
  if the admin ever allows raw HTML from untrusted users.
- **`security.txt` is absent by design.** Supply a monitored security contact
  (and a policy URL, if any) and it can be added at
  `/.well-known/security.txt` in RFC 9116 form.
- **`procedures` in `lib/content.ts` is unreferenced**, and `specialties.slice(0, 5)`
  hides the sixth speciality (PRP). That is a content/rendering mismatch, not a
  crawler problem; `llms.txt` now describes only what the page actually shows.
- **No sitemap index / image sitemap** — 7 URLs and one content type; splitting
  would add files with no benefit.
- **Measurement scope** — validated against a local production build with the
  same headers and routes as production. The vhost itself was not applied, so
  TLS/proxy behaviour is verified only for the existing PHP app.
- **`.htaccess` was syntax-reviewed, not executed.** No Apache or LiteSpeed
  binary is available on this machine. It uses only core directives plus
  `mod_rewrite`, `mod_headers`, `mod_expires`, `mod_deflate` and `mod_mime`, and
  every `Options` line is module-guarded so a host with a narrow `AllowOverride`
  cannot turn every request into a 500. `Require all denied` needs Apache 2.4+,
  which is the aaPanel default.
- **The nginx snippet does pass `nginx -t`.** Verified by swapping the four
  absolute paths (certificate, key, PHP include, log) for local test paths —
  "syntax is ok … test is successful". The paths in the file are the aaPanel
  defaults and must be checked against the real host before applying.

---

## 8. Deployment checklist

```bash
npm ci
npm run build
# restart the Node process on 127.0.0.1:3011
npm run seo:check https://noidaorthopedicclinic.com
npm run seo:csp    https://noidaorthopedicclinic.com
```

Then, in the panel: confirm `/robots.txt`, `/sitemap.xml`, `/llms.txt` return
`200` with the right content types through the proxy (not the app's HTML 404),
and resubmit `sitemap.xml` in Search Console. No server change is needed for the
security headers — the app sends them.
