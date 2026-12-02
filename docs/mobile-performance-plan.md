# Mobile performance plan

Written after measuring the live site in a throttled mobile emulation, not from
intuition. Every number below can be reproduced with `npm run perf:mobile`.

> **Status (latest run).** Phase 1 and most of Phases 2–4 are in. Home LCP went
> **9.6 s → 1.3 s**, TBT **707 → 466 ms**, transferred **448 → 275 KB**, and the
> page is 17 794 px instead of 18 587. The remaining TBT is the size of the home
> page's own DOM, not an animation: `/blog` (260 nodes) measures 141 ms with the
> same bundle. See §7 for what is left and §1 for the original numbers.

---

## 0. The harness, corrected

The first measurements were taken with `mobile: true` device metrics but no
touch emulation, so the page still reported `pointer: fine` and kept every
ambient canvas running — a desktop animation loop measured at phone speed.
`scripts/perf/measure.mjs` now enables touch emulation as well, which is what
a phone actually reports, so the numbers include the capability gate working.

---

## 1. Baseline (before any of this work)

**Conditions:** 390 × 844 (Pixel 7 class), DPR 3, slow 4G (1.6 Mbps down,
750 Kbps up, 150 ms RTT), 4× CPU throttling, cold cache, production build
(`next build` + `next start`).

| | Home `/` | Blog `/blog` | Home **with JS blocked** |
| --- | --- | --- | --- |
| First Contentful Paint | 1.5 s | 1.1 s | 0.6 s |
| **Largest Contentful Paint** | **9.6 – 10.4 s** | 1.2 s | **0.6 s** |
| Total Blocking Time | 680 – 1 307 ms | 0 ms | 0 ms |
| Long tasks (> 50 ms) | 3 – 9, worst **633 ms** | 0 | 0 |
| Transferred | 448 KB | 336 KB | 256 KB |
| Layout shift (CLS) | 0 | 0 | 0 |
| DOM nodes | 1 689 | — | — |
| Page height | **18 587 px (≈ 22 screens)** | — | — |

Scroll behavior on the home page (24 flicks down the page):

| Frame time | Value |
| --- | --- |
| p50 | 18 ms |
| p90 | 30 ms |
| frames over 32 ms (below 30 fps) | 13 of 165 |
| frames over 50 ms | 7 |
| worst frame | 82 ms |

Animation churn while the hero is in view: **123 `requestAnimationFrame`
callbacks per second**, i.e. two canvases repainting at display rate. They are
not unguarded — `kinetic-grid.tsx` parks its loop when the hero scrolls away and
`halftone-hero-text.tsx` sleeps once the dots settle — but on a phone that is
still a full-viewport repaint underneath a hero that is only being looked at.
`scroll-burn-text.tsx` animates only on scroll.

### The finding that matters

`LCP 0.6 s → 9.6 s` is caused entirely by **JavaScript**. With the JS chunks
blocked, the hero paints in 616 ms. Everything else is already fast: FCP 1.5 s,
CLS 0, no server slowness.

The LCP element is the hero cut-out photo (`.hero-doctor-img`). It is
downloaded by 950 ms and the element is opaque by 4.2 s, yet the first frame
that actually commits it lands at ~9.6 s: the main thread is saturated by
hydration plus three always-running canvas animations, so paint is starved.

Confirming probes:

| Probe | LCP |
| --- | --- |
| JS blocked (`Network.setBlockedURLs`) | 616 ms |
| CPU 1× instead of 4× | 8.9 s (still bad → not purely CPU frequency) |
| `prefers-reduced-motion: reduce` | 10.9 s (**the effects do not respect it for load cost**) |
| `/blog` (no hero canvases, no GSAP) | 1.2 s |

---

## 2. What is actually costing the time

| # | Cause | Where | Weight |
| --- | --- | --- | --- |
| 1 | Three full-screen canvas effects mount and draw during hydration: kinetic grid, halftone headline, 4-screen scroll-burn | `components/ui/kinetic-grid.tsx`, `halftone-hero-text.tsx`, `scroll-burn-text.tsx` | 977 rAF callbacks in the first 8 s; ~800 ms of blocking |
| 2 | 26 client components hydrate on first load, most of them below the fold | `components/**` | 205 KB JS transfer, 633 ms worst long task |
| 3 | GSAP + ScrollTrigger shipped for simple fade-up reveals | `components/arden/RevealAnimations.tsx` | 51 KB gzip of the 205 KB |
| 4 | A scroll runway of `calc(100svh * 4)` turns the page into 22 screens of scroll-linked animation | `app/arden.css` `.sbt-runway` | 18 587 px of scroll to animate through |
| 5 | The hero image starts at `opacity: 0` and fades in over 1.4 s | `app/globals.css` `.hero-doctor-img` | Delays the LCP candidate by the length of the fade |
| 6 | 4 of 19 `<Image>` calls have no `sizes`, so the browser picks an oversized variant | `Hero.tsx`, `Navbar.tsx`, `AboutSection.tsx` | 1920w requested for a 390px viewport |
| 7 | One 97 KB (17.4 KB gz) stylesheet, much of it desktop-only | `app/arden.css` (4 531 lines) | Parse cost, minor |

---

## 3. The plan

Ordered by measured impact per hour of work. Each item says what changes, in
which file, and what it should move.

### Phase 1 — get the first frame back (target: LCP under 3 s)

**1.4 was dropped.** It asked for `next/dynamic` on the below-the-fold
sections, but Next's own docs (`node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md`)
say automatic code splitting "is currently **not** supported" when a Server
Component dynamically imports a Client Component — the chunk ships anyway. The
real deferral would be `ssr: false` behind a viewport gate, which removes the
FAQ and journal copy from the HTML; on a clinic site that is an SEO trade, not
a free win.

**1.1 Render the heavy hero effects only on capable devices.**
`components/Hero.tsx` currently mounts `KineticGrid` and `HalftoneHeroText`
unconditionally, which means all three canvases run on a mid-range phone.

- Decide once on mount: `window.matchMedia("(min-width: 768px) and (pointer: fine)")`,
  plus `prefers-reduced-motion`, plus `navigator.hardwareConcurrency >= 4`
  and `navigator.deviceMemory >= 4` when available.
- When the test fails, render a static fallback: the existing
  `.hero-canvas` / `.hero-texture` gradient layers already look right, so the
  canvas components can simply not mount (their markup stays in the CSS).
- Do the same inside `scroll-burn-text.tsx`: below 768 px render the sections
  as normal static blocks (`ScrollBurnText` already has a `--static` variant).

*Expected:* removes ~900 rAF callbacks and most of the 680 ms TBT from the
critical path; LCP should land near FCP (1.5–2.5 s).

**1.2 Close the gaps left in the existing loop guards.**
`kinetic-grid.tsx` already parks its loop when off screen and
`halftone-hero-text.tsx` already sleeps when the dots settle, so the remaining
work is narrower than it first looked:

- `kinetic-grid.tsx` repaints every frame while the hero is visible even on a
  phone where no pointer will ever move across it. Gate the continuous loop on
  the same capability test as 1.1, or drive it from pointer movement only.
- No component pauses on `document.visibilitychange` — add it, so a backgrounded
  tab costs nothing.
- The halftone's dot field is computed per pixel at mount; on a phone, compute it
  once at a coarser sample rate or ship a pre-rendered image of it.

*Expected:* hero-time repaints 123/s → 0 on phones; background tabs free.

**1.3 Stop hiding the LCP image.**
`app/globals.css`:
`.hero-doctor-img { animation: heroDrFade 1.4s var(--ease) 0.25s both; }`
starts at `opacity: 0`. Either drop the fade, or animate a wrapper's
`transform`/`filter` instead of opacity so the image is a valid LCP candidate
from its first paint.

**1.4 Do not hydrate the below-the-fold UI on first load.**
`app/page.tsx` imports nine sections eagerly. Convert the ones that are not
visible initially to `next/dynamic` with `ssr: true` (markup still server
rendered, JS arrives later): `GallerySection`, `FaqSection`,
`ReviewsSection`, `CarePathway`, `CtaBand`. Client boundary for
`RevealAnimations` should start in `requestIdleCallback`.

*Expected:* 205 KB → roughly 120 KB on the critical path; TBT under 300 ms.

### Phase 2 — delete the framework cost (target: TBT under 200 ms, −50 KB)

**2.1 Replace GSAP ScrollTrigger with CSS + one IntersectionObserver.**
`components/arden/RevealAnimations.tsx` is 81 lines of fade-up, parallax and a
counter — all of it reproducible with `ScrollReveal.tsx`'s existing
IntersectionObserver pattern plus CSS transitions, and the counters with a
small `requestAnimationFrame` tween that only runs while visible.

*Expected:* −51 KB gzip, and no ScrollTrigger work on every scroll event.
If GSAP is kept for one specific effect, import it dynamically from that
component only.

**2.2 Give the browser permission to skip offscreen work.**
Add to the section wrappers in `app/arden.css`:

```css
.faq, .review, .gallery-section, .home-article, .home-case-study, .about2 {
  content-visibility: auto;
  contain-intrinsic-size: 1px 900px;
}
```

*Expected:* with 1 689 nodes and a 22-screen page, this removes layout and
paint for roughly 80 % of the document until it is scrolled to.

### Phase 3 — make scrolling feel native (target: p90 frame under 20 ms)

**3.1 Shorten the scroll runway on mobile.**
`.sbt-runway { height: calc(100svh * 4) }` means four full screens of scrolling
for one text animation. On mobile use `calc(100svh * 1.5)` (or the static
variant from 1.1), which also cuts the page from 22 screens to ~9.

**3.2 One scroll listener, one frame.**
Three components add their own scroll listeners (all correctly `passive`).
Coalesce reads and writes into a single `requestAnimationFrame` tick, and only
apply `will-change`/`transform` to elements currently in view.

**3.3 Respect reduced motion for cost, not just style.**
Today `prefers-reduced-motion` only changes easing; the loops still run. It
should also skip mounting the canvases and the scroll scrub.

### Phase 4 — trim the payload (target: under 300 KB transferred)

**4.1 Add `sizes` to the 4 `<Image>` calls that lack it** — `Hero.tsx:70`,
`Navbar.tsx:54`, `AboutSection.tsx:29` and the share image in
`BlogEditorModal.tsx`. The hero should be
`sizes="(max-width: 767px) 90vw, 40vw"`. One line per image, and the browser
stops fetching 1920w variants for a 390px screen.

**4.2 Serve the hero cut-out in a sensible size.** The source is
`public/images/dr-amit-real-cutout.png` at **1.66 MB**, and it is byte-identical
to `dr-amit-full.png` and `dr-amit-aggarwal-cutout.png` (verified md5) — three
copies of one file. Pre-optimise it to a ~900 px wide WebP/AVIF so the image
optimizer is not decoding a 1.66 MB PNG on every cold request, and delete the
duplicates.

**4.3 Split the stylesheet by breakpoint.** `app/arden.css` is 4 531 lines and
97 KB, with large desktop-only blocks. Wrapping the desktop rules in
`@media (min-width: 1024px)` lets the browser skip parsing them on phones.
Low priority — 17.4 KB gzip is already acceptable.

**4.4 Leave these alone.** Fonts are fine (one 10 KB Archivo Black woff2, body
text uses the system Helvetica stack — zero download). `next/image` is already
emitting WebP/AVIF. CLS is already 0. The server response is not the problem.

---

## 4. Acceptance targets

| Metric | Baseline | Target | **Measured now** |
| --- | --- | --- | --- |
| LCP (mobile 4G, 4× CPU) | 9.6 s | < 2.5 s | **1.3 s** ✅ |
| FCP | 1.5 s | — | **1.3 s** |
| TBT | 680–1 307 ms | < 200 ms | **466 ms** ⚠️ (blog: 141 ms) |
| rAF per second while hero is in view | 123 | 0 on phones | **0 on phones** ✅ |
| CLS | 0 | 0 | **0** ✅ |
| Transferred | 448 KB | < 300 KB | **275 KB** ✅ |
| Longest task | 633 ms | — | **408 ms** ⚠️ |
| DOM nodes | 1 689 | — | 1 689 (untouched) |
| Page height | 18 587 px | < 10 000 px | **17 794 px** ⚠️ |

Two targets are unmet on purpose, and they are the same target twice: the
remaining long task is hydration and layout of 1 689 DOM nodes. 721 of those
are the individual glyph boxes the burn effect needs, and the rest are the nine
sections. Cutting them means cutting features, so it is left as a decision
rather than done quietly.

---

## 5. How to verify each step

```bash
# production build, measuring the real thing
npm run build
npx next start -p 3011

# throttled mobile run (Pixel 7, slow 4G, 4x CPU)
npm run perf:mobile                    # defaults to http://127.0.0.1:3011/

# variants used for the diagnosis above
CPU=1 npm run perf:mobile              # without CPU throttling
BLOCKJS=1 npm run perf:mobile          # HTML + CSS only, the floor
REDUCED=1 npm run perf:mobile          # prefers-reduced-motion: reduce
PERF_URL=http://127.0.0.1:3011/blog npm run perf:mobile
```

`scripts/perf/measure.mjs` prints FCP, LCP, TBT, long tasks, transferred bytes
by type and the twelve largest resources, all through the browser's own
PerformanceObserver — no third-party service, no Lighthouse install. It sets
PixF7 metrics, touch emulation (`pointer: coarse`), slow 4G and 4× CPU
throttling, so what it measures is what a phone gets.

Companions:

```bash
node scripts/perf/height-audit.mjs   # where the page height actually goes
node scripts/perf/by-function.mjs    # CPU profile, self time per chunk
node scripts/perf/profile.mjs        # CPU profile, self time per function
node scripts/perf/check-burn.mjs     # is the burn still animating
```

Measure the same way after each change and keep the table above honest.

---

## 6. Not recommended

- Removing smooth scrolling or the reveal animations outright — the site's
  character is the point; the plan keeps every effect on desktop and on
  capable phones.
- Preloading more assets to "fix" LCP — the hero already has `priority`; the
  delay is main-thread, not network.
- Dropping `next/image` for raw `<img>` — it is currently doing useful work.

---

## 7. What was done, and what is left

Done and measured:

- **1.1 / 1.2** capability gate (`lib/ambient.ts`) wired into `KineticGrid`
  (draws one frame and stops) and `HalftoneHeroText` (one frame, no pointer
  listeners, no loop); `visibilitychange` handling in both.
- **1.3** the hero cut-out fades in from `opacity: 0.01`, so it is a valid LCP
  candidate from its first paint.
- **2.1** GSAP and ScrollTrigger gone — parallax is one rAF off one scroll
  listener, counters are an `IntersectionObserver` plus a cubic-out tween.
  `gsap` removed from `package.json` too, so it cannot creep back.
- **2.2** `content-visibility: auto` on the FAQ, gallery, reviews and journal
  blocks, with measured `contain-intrinsic-size` values so the scroll bar does
  not jump. This is what dropped 140 KB of below-the-fold images from the load.
- **3.1** the burn runway is 0.7 screens per block below 768 px (CSS variable
  `--sbt-k`), which is ~1 000 px less scroll for the same read.
- **4.1** `sizes` on every content image.
- **4.2** the 1.66 MB hero PNG is now a 65 KB WebP at its native 896 × 1 200; the
  two byte-identical duplicates are deleted.

Left, in order of value:

1. **TBT under 200 ms** needs fewer nodes, not faster nodes. Options: draw the
   burn with one element per word instead of per glyph (≈700 nodes), drop a
   home section, or paginate the journal block.
2. **Page height under 10 000 px** is the same decision: the nine home sections
   are ~13 000 px of content at 390 px wide.
3. **Phase 4.3** (split `arden.css` by breakpoint) is worth ~17 KB of parse at
   best; not started because the wins above are larger.
