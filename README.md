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

## Home page articles

The three home cards come from `data/home-articles.json` (`{ "slugs": [...] }`,
max 3, order = left card / feature card / right card). The `/admin` panel writes
that file and calls `revalidatePath("/")`.

Note: that file write needs a writable disk. On Vercel the filesystem is
read-only, so `/admin` can display the selection but cannot save it — edit
`data/home-articles.json` and redeploy instead.

## Deploy

Import this repo on Vercel (framework preset: Next.js), then add
`ADMIN_PASSWORD` under Project → Settings → Environment Variables.
