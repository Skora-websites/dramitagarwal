# dramitagarwal

Website for Dr. Amit Aggrawal — Orthopaedic Surgeon, Noida Orthopaedic Clinic
(Sector 26, Noida). Next.js 16 App Router, React 19, TypeScript, plain CSS.

## Pages

- `/` — home (hero, about, specialties, care pathway, reviews, journal, gallery, FAQ)
- `/blog` — journal list with categories and pagination
- `/blog/[slug]` — full articles
- `/privacy` — privacy notice (no analytics, no advertising cookies, WhatsApp hand-off)
- `/terms` — terms of use, medical disclaimer
- `/admin` — the content panel (home copy, gallery, blog, settings, account)

## Run locally

```bash
npm install
npx next dev -p 3010
```

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | for /admin | Bootstrap password; hashed with scrypt into `data/cms/account.json` on first sign-in |
| `ADMIN_SECRET` | optional | Key used to sign the admin session cookie (otherwise derived from the account file) |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical origin used by metadata, sitemap and robots. Falls back to `https://sportswaladoctor.com` (`lib/site.ts`) |

No analytics, mailer or payment credential is read: the site runs none of them.

Copy `.env.example` to `.env.local` and set a real password for local work.

## Content and the admin panel

All public copy, articles, gallery slides and contact details live in the CMS at
`/admin` and are stored as JSON under `data/cms/` (seeded from `lib/content.ts`
on first boot). That directory and `public/admin-uploads/` are gitignored: they
are runtime state, not source.

Because the CMS writes to disk, the app needs a **Node server with a writable
application directory**. A read-only or ephemeral filesystem (Vercel, Netlify)
will serve the site correctly but cannot save an edit.

## Deploy

The live host is nginx with the app on localhost behind it:

```bash
npm ci && npm run build
pm2 start "npx next start -p 3011" --name clinic   # or the panel's Node manager
```

Then apply the vhost in `docs/server/nginx-noida.conf` (proxy to `127.0.0.1:3011`,
TLS, HTTP→HTTPS) and set `ADMIN_PASSWORD` in the server environment. Response
security headers, caching and the crawler policy ship with the code
(`next.config.ts`, `app/robots.ts`, `app/sitemap.ts`), so no extra server config
is required for them.

After a deploy, confirm the crawler surface and the interface:

```bash
node scripts/seo/validate.mjs https://sportswaladoctor.com   # npm run seo:check
node scripts/seo/csp-check.mjs https://sportswaladoctor.com  # npm run seo:csp
node scripts/quality/audit.mjs https://sportswaladoctor.com  # npm run check:quality
```

`check:quality` walks every sitemap page in a real browser and checks alt text,
accessible names, labels, heading order, 24 px target sizes, text contrast,
keyboard focus visibility, horizontal overflow at 320 px and dead internal links.

## Crawler and server files

| File | Served by |
| --- | --- |
| `/robots.txt` | `app/robots.ts` |
| `/sitemap.xml` | `app/sitemap.ts` (CMS-driven) |
| `/llms.txt`, `/llm.txt` | `app/llms.txt/route.ts`, `app/llm.txt/route.ts` → `lib/llms.ts` |
| `/.well-known/security.txt` | `app/.well-known/security.txt/route.ts` (RFC 9116) |
| `/manifest.webmanifest` | `app/manifest.ts` |

The host is nginx; `.htaccess` is kept only for a directly served Apache/LiteSpeed root, and `docs/server/nginx-noida.conf` is the vhost reference. Set `server_name` and the certificate paths there to the domain that `NEXT_PUBLIC_SITE_URL` names, so canonical tags, the sitemap and the redirect all use one host.

## Before launch

`docs/production-readiness.md` holds the audit matrix, the privacy/legal
assessment and the current go-live blockers (legal entity details, retention
period, image licensing evidence, counsel review of the terms).
