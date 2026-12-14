# Security audit — 14 December 2026

Assessed the repository and the dev server on `127.0.0.1:3124`. No external system
was tested. This is a risk-based review against OWASP guidance, not a penetration
test, and it does not prove the application is secure.

## 1. Attack surface

| Surface | What is there | Trust boundary |
| --- | --- | --- |
| Public pages | `/`, `/blog`, `/blog/<slug>`, `/privacy`, `/terms`, 404 | Untrusted input: URL paths and query (`category`, `page`) |
| Admin screens | `/admin`, `/admin/{home, blogs, gallery, services, testimonials, videos, settings, account}`, `/admin/login` | Session cookie; every page re-checks the session |
| Server Actions | 25 exported actions in `lib/admin/actions.ts` | POST target; 23 call `requireSession()`, the other two are login and logout |
| Upload | `uploadImageAction` → `public/admin-uploads/` | Admin only; file bytes untrusted |
| Remote fetch | `rehostImageAction` fetches a URL typed by an admin | SSRF surface |
| Files on disk | `data/cms/*.json`, `public/admin-uploads/` | Not web-served; `data/` has no route |
| Third parties | WhatsApp (outbound link), YouTube iframe after a click, Google Maps link | No inbound webhooks, no inbound API |
| Secrets | `ADMIN_PASSWORD`, optional `ADMIN_SECRET` | Server only; `.env*` gitignored |

No API routes, no webhooks, no database, no payment integration, no CORS policy
(the app is same-origin only).

## 2. Findings

Severity is the risk before the fix.

| # | Severity | Finding | Evidence | Status | Fix | Test |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **High** | SSRF in remote image import. A host-name blocklist was the only guard, and `redirect: "follow"` followed a redirect to any address, including `169.254.169.254` (cloud metadata) and `localhost`. DNS names pointing at private IPs passed. | `rehostImageAction`, old `PRIVATE_HOST` regex | **Fixed** | New `lib/security/safe-fetch.ts`: scheme and port allowlist, no credentials in the URL, DNS resolution checked on every hop (IPv4, IPv6, IPv4-mapped, CGNAT, link-local, ULA), manual redirects capped at 3, 8 s timeout, 5 MB streamed cap. | `npm run security:units` — 9 hostile URLs refused |
| 2 | **High** | Uploaded file type trusted the browser's `Content-Type`, so an HTML or script file could be stored with an image extension. | `uploadImageAction` | **Fixed** | Magic-byte detection in `lib/security/image-type.ts`; the stored extension comes from the detected type; `wx` flag prevents overwrite. | `node tests/security-upload.mjs` — a real PNG is accepted, an HTML file renamed `.png` is refused |
| 3 | **Medium** | The image import read the whole response into memory before checking its size. A slow or endless response could exhaust memory. | `await response.arrayBuffer()` | **Fixed** | The body is streamed with a running byte count and cancelled at 5 MB; `Content-Length` is checked first. | Code review; a live oversize response was not produced |
| 4 | **Medium** | Server Action body limit was left at the 1 MB default, so the 5 MB image path and the 5 MB upload promise could not work; large posts would fail with a framework error rather than a clear message. | `next.config.ts` | **Fixed** | `experimental.serverActions.bodySizeLimit: "6mb"` (5 MB file plus multipart overhead). | Upload test with a small file; a 5 MB file was not uploaded |
| 5 | **Medium** | The image upload did not work at all inside the blog editor: the field rendered a `<form>` inside the editor's `<form>`, which is invalid HTML. Nothing reached the server, so the type check above was unreachable from that screen. | `components/admin/ui.tsx`, `BlogEditorModal.tsx` | **Fixed** | The upload button now calls the action directly with `FormData`; the nested form is gone. | `node tests/security-upload.mjs` — "Image uploaded." appears in the editor |
| 6 | **Low** | `ADMIN_SECRET` was documented but never read; the cookie key always came from `data/cms/account.json`. | `lib/admin/session-token.ts` | **Fixed** | `sessionSigningKey()` prefers `ADMIN_SECRET`, falling back to the file. Changing it signs every device out. | Cookie forgery check in `npm run security:check`; env path not exercised |
| 7 | **Low** | No `Cross-Origin-Opener-Policy` and no `X-DNS-Prefetch-Control`. | `next.config.ts` | **Fixed** | `COOP: same-origin-allow-popups` (the WhatsApp window must still open) and `X-DNS-Prefetch-Control: off`. | Header checks pass |
| 8 | **Low** | Login rate limiting is an in-memory map, so a restart clears it and a second server process would double the limit. | `lib/admin/auth.ts` | **Accepted** | Single process behind nginx; the limiter is 5 attempts per 10 minutes per IP. Documented rather than changed. | Not tested end-to-end: dev mode deliberately skips counting for loopback |
| 9 | **Low** | The admin session cookie is not `SameSite=Strict` and there is no explicit CSRF token. | `lib/admin/actions.ts` | **Accepted** | `SameSite=Lax` plus Next's Server Action Origin/Host check. Strict would break the sign-in redirect flow. | The framework check is documented, not independently tested |
| 10 | **Low** | CSP keeps `script-src 'unsafe-inline'` and `style-src 'unsafe-inline'`. | `next.config.ts` | **Accepted** | Removing them needs a nonce pipeline across the RSC payload and the animation code. Documented as a known gap. | The production CSP was not exercised in this dev-server run |
| 11 | **Info** | `sourceMappingURL` / source maps are not exposed in production. | `next.config.ts` (default) | **Verified** | — | No `.map` requests tested; default is off in production |
| 12 | **Info** | Errors do not print stacks or SQL to visitors. | `app/error.tsx`, `app/global-error.tsx` | **Verified** | — | Login page contains no stack-trace pattern |

## 3. Controls that were already correct

- **Authorisation on the server, not the UI.** Every admin page and 23 of 25
  actions call `requireSession()`; the two exceptions are login and logout.
  `proxy.ts` is an optimistic gate only, and says so.
- **Session tokens.** HMAC-SHA256 over the session id, compared with
  `timingSafeEqual`, bound to a server-side session record with an expiry.
- **Passwords.** scrypt with a per-account salt, timing-safe comparison, a
  minimum length, and a change-password flow that verifies the old password.
- **Cookie flags.** `httpOnly`, `SameSite=Lax`, `Secure` in production, 7-day
  expiry, path `/`.
- **Open redirect.** `loginAction` accepts only a `next` value that starts with
  `/admin/` (or equals `/admin`) and contains no `..`.
- **XSS.** Article HTML goes through a `sanitize-html` allowlist twice — on save
  and on render. Scheme allowlist, no event handlers, no `iframes`, no
  `javascript:` URLs. React escapes all other output.
- **Path traversal.** Upload filenames are generated (`Date.now()`,
  `crypto.randomBytes`); user-supplied names never reach the filesystem.
  `data/cms` is not inside `public/`.
- **Secrets.** `.env`, `.env*.local`, `data/cms/` and `public/admin-uploads/` are
  gitignored; only `.env.example` is tracked and it holds placeholders.
  `NEXT_PUBLIC_` is used for the site URL only.
- **Headers.** `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy,
  Permissions-Policy, HSTS, no `X-Powered-By`, CSP in production.
- **Admin area.** `noindex, nofollow, noarchive` metadata and an HTTP
  `X-Robots-Tag`, `Cache-Control: private, no-store`.

## 4. Tests performed (and their result)

```bash
npm run security:units   # 30/30 — address blocking, URL guards, image sniffing
npm run security:check   # 31/31 — access control, headers, exposed files, 404
node tests/security-upload.mjs   # valid PNG stored, HTML renamed .png refused
```

`security:check` confirms that nine admin routes redirect a signed-out visitor to
the login screen, that a forged cookie is rejected, that `/data/cms/*`, `.env*`,
`package.json`, `node_modules` and `.git` are not served, and that unknown routes
return 404.

## 5. Not tested, and what remains

- **DNS rebinding.** The address check happens at lookup time; a hostile DNS
  server can still answer differently when `fetch` resolves again. The real
  control is an egress firewall on the host that denies private ranges. Not
  implemented here.
- **Rate limiting in production.** Dev mode skips the limiter for loopback, so
  the lockout was not exercised.
- **Production CSP.** The policy is only attached when `NODE_ENV=production`;
  this run used the dev server.
- **Browser-level XSS.** The blog suite covers stored XSS in metadata and JSON-LD;
  it was not re-run here (it needs its own port and password).
- **Dependency vulnerabilities.** `npm audit` was not run; the dependency tree is
  small (Next, React, sanitize-html, sharp).
- **Host and OS.** TLS configuration, file permissions on `data/cms/`, backup
  encryption and log access belong to the hosting provider and were not reviewed.
- **Authentication secrets.** `ADMIN_PASSWORD` lives in `.env.local` in this
  workspace. It is gitignored, but the production value must be set in the host
  environment, and the reset script takes the password as a command-line
  argument — visible in shell history and process lists. Prefer an interactive
  prompt if that matters.
- **Content security.** `img-src https:` allows any remote image in article
  bodies; an admin could embed a tracker. Low risk, accepted.

## 6. Priorities

1. Put an egress rule on the server: deny private, link-local and metadata
   ranges. This is the only complete SSRF control.
2. Confirm production `.env` values and rotate `ADMIN_PASSWORD`; consider setting
   `ADMIN_SECRET` so the signing key is independent of the data directory.
3. Add server-side log review or alerting for repeated failed logins.
4. Plan a nonce-based CSP if the browser support matrix allows it.
