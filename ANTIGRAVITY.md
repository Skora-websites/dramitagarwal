# Dr. Amit Aggarwal — Noida Orthopaedic Clinic / Project Handoff

## 1. Executive Summary & Purpose

This project is a high-performance, single-page medical website for **Dr. Amit Aggarwal**, a senior orthopaedic surgeon based in Sector 26, Noida, Uttar Pradesh.

The design fuses two aesthetic references:
1. **Behance Doctor Concept** (`/gallery/250570031/...`):
   - Floating frosted pill navbar near the top.
   - Giant bold display headline `Meet Dr. Amit Aggarwal` spanning `100vw` across the viewport.
   - Authentic studio cutout of Dr. Amit Aggarwal in medical lab coat with stethoscope, completely fixed/static against the background.
   - Interactive SatoriUI `KineticGrid` interactive canvas grid background in site teal tones.
   - Bottom bar with CTA and key trust stats (`10k+ Satisfied Patients`, `18+ Years Of Experience`).
2. **Webflow Doctor Editorial Template** (`dr-arden.webflow.io`):
   - Credentials marquee strip.
   - Two-column About section with clinic photography and institutional affiliations (Fortis Noida, DHAS, JLN).
   - Interactive Specialties accordion synced with a sticky image panel on desktop.
   - Procedures grid, Testimonials snap carousel, Appointment form, Journal preview cards, FAQ accordion, and comprehensive Footer.

---

## 2. Architecture & Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, React 19, TypeScript).
- **Styling**: Pure CSS design system in [app/globals.css](file:///d:/Skora%20Websites/dramitaggarwal/app/globals.css) using CSS Custom Properties (`:root`). **Tailwind CSS is NOT used in this project.**
- **Typography**: Two families, both via `next/font/google` — **Manrope** (`var(--font-manrope)`) for all body/UI text and **Archivo Black** (`var(--font-archivo)`) for display headings (section titles, hero canvas, footer wordmark). `--serif` is an alias of `--sans`; no local font files are shipped.
- **Images**: `next/image` with WebP/AVIF automatic optimization.
- **Development Server**: Runs on port `3010` (`http://localhost:3010` or `http://127.0.0.1:3010`). Note: port 3000 is occupied by another local project on the machine.
- **Dev Origin Whitelist**: `next.config.ts` includes `allowedDevOrigins: ["localhost", "127.0.0.1", "192.168.1.14"]`.
- **SEO & Structured Data**:
  - `Physician` and `MedicalClinic` JSON-LD schema in [app/layout.tsx](file:///d:/Skora%20Websites/dramitaggarwal/app/layout.tsx).
  - Native [app/robots.ts](file:///d:/Skora%20Websites/dramitaggarwal/app/robots.ts) -> `/robots.txt`.
  - Native [app/sitemap.ts](file:///d:/Skora%20Websites/dramitaggarwal/app/sitemap.ts) -> `/sitemap.xml`.
  - LLM Discovery: [app/llms.txt/route.ts](file:///d:/Skora%20Websites/dramitaggarwal/app/llms.txt/route.ts) (`/llms.txt`) and [app/llm.txt/route.ts](file:///d:/Skora%20Websites/dramitaggarwal/app/llm.txt/route.ts) (`/llm.txt`).

---

## 3. Key Components & Implementation Details

### A. Navigation ([components/Navbar.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Navbar.tsx))
- **Container**: Floating frosted pill (`border-radius: 12px; height: 56px; backdrop-filter: blur(20px); background: rgba(240, 248, 246, 0.92);`).
- **Logo (Left)**: Real clinic logo at [public/images/logo.png](file:///d:/Skora%20Websites/dramitaggarwal/public/images/logo.png) (Noida Orthopedic Clinic + Dr. Amit Aggrawal) rendered with alpha transparency.
- **Three Central Links**:
  1. `Home` -> `#top`
  2. `Blog` -> `#journal`
  3. `Contact Us` -> `https://noidaorthopedicclinic.com/booking.php` (external portal with `↗` indicator)
- **CTA Button (Right)**: Rounded outlined `Book Appointment ↗` button matching the Behance reference. Clicking opens the WhatsApp Booking Modal.
- **Mobile Navigation**: Hamburger toggle on `< 720px` that opens a full-screen drawer with the 3 links and appointment CTA.

### B. WhatsApp Appointment Modal ([components/AppointmentModal.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/AppointmentModal.tsx))
- Accessible overlay modal (`role="dialog" aria-modal="true"`) with backdrop blur.
- Fields: Patient Full Name, Mobile / WhatsApp Number, Specialty Dropdown, Preferred Date, Consultation Slot, Symptoms / Notes.
- **Submission Action**: Compiles formatted markdown text and redirects to WhatsApp:
  `https://wa.me/919654085326?text=${encodeURIComponent(formattedMessage)}`
- Triggered by: Navbar button, Hero bottom-bar button, and Mobile drawer button.

### C. Hero Section ([components/Hero.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Hero.tsx))
- **Gallery carousel ([components/ui/carousel-squeeze.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/ui/carousel-squeeze.tsx))**: squeeze row — one 16:9 hero, three shrinking columns and a tail of 10px slats, with hover stretch and a strip that slides and trims. Below a 640px container it switches to a plain one-slide carousel (arrows step and stop at the ends, 4:3-ish slide) using the same easeOutExpo slide. Styled by `carousel-squeeze.css` (`sq-` classes), not Tailwind.
- **Section backdrops (Specialized field / Patient stories)**: `GradientNoise` is a static layer set — two radial-gradient spots, a dot grid, a baked grain tile (`public/images/grain.png`, 128×128, alpha 18, tiled at 128px) and a vignette. No canvas, no `requestAnimationFrame`, no client JS (the old animated grain was removed for mobile frame cost).
- **Kinetic Grid Background**: SatoriUI interactive canvas grid ([components/ui/kinetic-grid.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/ui/kinetic-grid.tsx)) with cursor proximity warp, bell falloff, and click ripples. Transparent canvas with site teal strokes (`rgba(14, 35, 34, 0.11)` base, `rgba(43, 113, 111, 0.55)` active).
- **Backdrop Gradient**: Rich, darker medical sage/slate radial gradient:
  `radial-gradient(ellipse at 50% 30%, #a2c4be 0%, #8db2ac 48%, #769e97 90%)`
  Provides high visual contrast against the white medical coat.
- **Display Headline**:
  - `<div className="hero-headline-container">`: Centered across `width: 100vw; max-width: 100vw; left: 50%; transform: translateX(-50%);`.
  - `<h1 className="hero-headline">Meet Dr. Amit Aggarwal</h1>`: Font size `clamp(3rem, 8.2vw, 11.5rem)` with `line-height: 1.05; letter-spacing: -0.04em; white-space: nowrap;` spanning the entire viewport width behind the doctor without clipping.
  - `<span className="hero-credential-sub">MBBS, MS (Orthopaedics)</span>`: Aligned under the surname on the right.
- **Doctor Cutout Portrait**:
  - [public/images/dr-amit-real-cutout.png](file:///d:/Skora%20Websites/dramitaggarwal/public/images/dr-amit-real-cutout.png)
  - Features Dr. Amit Aggarwal's authentic facial likeness, warm smile, left-cheek mole, outfitted in a crisp white medical lab coat with stethoscope, both shoulders and arms fully visible.
  - 100% alpha transparent with zero white box or fringe artifacts.
  - Fixed and static: all hover and mouse-parallax transforms have been intentionally disabled per user instructions.
- **Bottom Bar**:
  - Left: `Book Appointment →` button (opens WhatsApp modal).
  - Right: Stats (`10k+ Satisfied Patients`, `18+ Years Of Experience`).

### D. Content & Body Sections ([app/page.tsx](file:///d:/Skora%20Websites/dramitaggarwal/app/page.tsx))
- **Marquee**: Infinite credential strip with CSS animation.
- **About Section**: Full biography, 4 stats (`18+` years, `2` gold medals, `2` fellowships, `3` joints replaced), clinic photo, and affiliations line.
- **Specialties ([components/Specialties.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Specialties.tsx))**: 6-part accordion with synced sticky photography for Joint Replacement, Knee Arthroscopy, Spine Surgery, Sports Injury, Complex Trauma, and Regenerative Medicine.
- **Procedures**: Card grid with bulleted clinical care breakdown.
- **Testimonials ([components/Testimonials.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Testimonials.tsx))**: Scroll-snap carousel of patient recovery stories.
- **Appointment Form ([components/AppointmentForm.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/AppointmentForm.tsx))**: In-page appointment request section with clinic hours, address, and Google Maps link.
- **Journal**: 3 articles on orthopaedic health, knee replacement myths, and sports injury rehabilitation.
- **FAQ ([components/Faq.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Faq.tsx))**: Accordion with patient frequently asked questions.
- **Footer ([components/Footer.tsx](file:///d:/Skora%20Websites/dramitaggarwal/components/Footer.tsx))**: Full clinic contact info, opening hours, social links, and copyright.

---

## 4. File Map & Assets

```
app/
  globals.css               # Unified design system tokens, hero, navbar, modal, and section styles
  layout.tsx                # Metadata, viewport, JSON-LD schemas, Navbar, Footer
  page.tsx                  # Home page layout assembling all sections
  robots.ts                 # /robots.txt
  sitemap.ts                # /sitemap.xml
  llm.txt/route.ts          # /llm.txt route
  llms.txt/route.ts         # /llms.txt route
components/
  Navbar.tsx                # Behance floating pill navbar + mobile drawer + modal state
  Hero.tsx                  # Behance hero section + KineticGrid + real doctor portrait
  AppointmentModal.tsx      # WhatsApp pre-filled booking modal dialog
  Specialties.tsx          # Accordion + synced sticky image panel
  Testimonials.tsx         # Scroll-snap patient reviews carousel
  AppointmentForm.tsx      # In-page appointment section
  Faq.tsx                  # FAQ accordion
  ScrollReveal.tsx         # IntersectionObserver reveal animations
  Footer.tsx               # Full footer with clinic info
  ui/
    kinetic-grid.tsx       # SatoriUI interactive animated grid canvas component
lib/
  content.ts                # Single source of truth for clinic info, stats, specialties, FAQs, testimonials
  site.ts                   # SITE_URL helper
  utils.ts                  # Lightweight className merging utility
public/
  images/
    logo.png                # Real Noida Orthopedic Clinic logo (transparent RGBA)
    dr-amit-real-cutout.png # Real Dr. Amit Aggarwal cutout in doctor's coat (transparent RGBA)
    dr-amit-real-reference.jpg # Source reference photo uploaded by user
    clinic.jpg              # Clinic room photo
    implant.jpg             # Joint replacement illustration
    surgery.jpg             # Surgical operation photography
    sports.jpg              # Sports medicine photography
```

---

## 5. Design Tokens (Current in `:root`)

- `--bone: #eaf2f0` (Site base background)
- `--paper: #f5fbfa` (Light surface / card background)
- `--ink: #0e2322` (Primary deep text)
- `--ink-soft: #52696a` (Subtle secondary body text)
- `--forest: #0b2d2c` (Dark forest green for sections / dark UI)
- `--accent: #2b716f` (Primary teal brand color)
- `--accent-2: #b6d9d4` (Light teal highlight)
- `--nav-h: 64px` (Navbar height metric)
- `--radius: 22px` (Standard card border radius)
- `--ease: cubic-bezier(0.16, 1, 0.3, 1)` (Fluid easing curve)

---

## 6. How to Run & Verify

1. **Start Dev Server**:
   ```bash
   npx next dev -p 3010
   ```
2. **Access in Browser**:
   `http://localhost:3010` (or `http://127.0.0.1:3010`)
3. **Type Check**:
   ```bash
   npx tsc --noEmit
   ```
   (Must complete with zero errors).

---

## 7. Next Potential Tasks & Enhancements

- **Dedicated Blog / Journal Routing**: Currently `#journal` anchors down to the in-page articles section. If full standalone blog posts are required, an `app/blog/[slug]/page.tsx` dynamic route can be added with full post markdown/MDX.
- **Form Backend Integration**: Currently the in-page form simulates submission, while the modal redirects directly to WhatsApp (which is the preferred booking flow in India). If database persistence (Supabase / Prisma) is needed later, an API route `/api/appointment` can be connected.

---

## 8. Home Page Articles & Admin Panel

The three cards in the home page journal block (`#journal`) come from the blog,
not from a hard-coded list.

- **Selection file**: `data/home-articles.json` — `{ "slugs": [...] }`, max 3.
  Order matters: 1 = left card, 2 = large feature card, 3 = right card.
  If fewer than three are chosen, the newest remaining posts fill the gaps.
- **Admin UI**: `/admin` — sign in, tick up to three articles, reorder with
  ↑/↓, save. Saving calls `revalidatePath("/")`, so the static home page is
  regenerated on the next visit (no rebuild needed).
- **Password**: set `ADMIN_PASSWORD` in the server environment
  (see `.env.local` for local dev). Optional `ADMIN_SECRET` signs the session
  cookie with a key separate from the password. Sessions last 12 hours.
- **Routes**: `POST/DELETE /api/admin/login`, `GET/POST /api/admin/selection`
  (both require the signed cookie). `/admin` and `/api/` are disallowed in
  `robots.txt` and the panel is `noindex`.
- **Hosting note**: this needs a Node server (`next start`). A static export
  behind Apache cannot write `data/home-articles.json`.
