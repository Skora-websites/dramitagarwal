# dramitagarwal

Website for Dr. Amit Aggrawal — Orthopaedic Surgeon, Noida Orthopaedic Clinic
(Sector 26, Noida). Next.js 16 App Router, React 19, TypeScript, plain CSS.

## Pages

- `/` — home (hero, about, specialties, care pathway, reviews, journal, gallery, FAQ)
- `/blog` — journal list with categories and pagination
- `/blog/[slug]` — full articles
- `/admin` — pick the three articles shown in the home page journal block

## Run locally

```bash
npm install
npx next dev -p 3010
```

## Environment

| Variable         | Required | Purpose                                        |
| ---------------- | -------- | ---------------------------------------------- |
| `ADMIN_PASSWORD` | for /admin | Password for the admin panel                 |
| `ADMIN_SECRET`   | optional | Key used to sign the admin session cookie      |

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

After a deploy, confirm the crawler surface:

```bash
node scripts/seo/validate.mjs https://noidaorthopedicclinic.com
node scripts/seo/csp-check.mjs https://noidaorthopedicclinic.com
```
