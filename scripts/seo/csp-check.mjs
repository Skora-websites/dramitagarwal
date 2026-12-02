/**
 * Does the security policy break the site?
 *
 *   node scripts/seo/csp-check.mjs [baseUrl]
 *
 * Loads the real pages in a real browser with the production headers in place,
 * records every console error, CSP violation and uncaught exception, then drives
 * the interactive parts the policy could plausibly break: the appointment modal
 * (inline handlers + WhatsApp link), the journal filters, and the admin login
 * form (a Server Action POST, which `form-action 'self'` has to allow).
 */

import { launch } from "../perf/cdp.mjs";

const BASE = (process.argv[2] ?? process.env.SEO_BASE ?? "http://127.0.0.1:3011").replace(/\/+$/, "");

const b = await launch({ port: 9361 });
const send = (method, params) => b.send(method, params, b.sessionId);

const problems = [];
b.on((msg) => {
  if (msg.method === "Runtime.exceptionThrown") {
    problems.push(`exception: ${msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text}`);
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    problems.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 300)}`);
  }
  if (msg.method === "Log.entryAdded") {
    const entry = msg.params.entry;
    if (entry.level === "error" || /content security policy/i.test(entry.text)) {
      problems.push(`log(${entry.level}): ${entry.text.slice(0, 300)}`);
    }
  }
});
await send("Runtime.enable");
await send("Log.enable");

const results = [];
const check = (pass, name, note = "") => results.push({ pass, name, note });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------------- home --------------------------------- */

await send("Emulation.setDeviceMetricsOverride", {
  width: 1366, height: 900, deviceScaleFactor: 1, mobile: false,
}, b.sessionId);
await b.goto(`${BASE}/`);
await sleep(2500);

const home = JSON.parse(
  await b.evaluate(`
    const img = document.querySelector(".hero-doctor-img");
    const btn = document.querySelector(".hero-book-btn");
    const stylesApplied = img ? getComputedStyle(img).opacity : "0";
    return JSON.stringify({
      heroImgLoaded: !!img && img.complete && img.naturalWidth > 0,
      opacity: stylesApplied,
      fontLoaded: getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim().length > 0,
      hasButton: !!btn,
    });
  `),
);
check(home.heroImgLoaded, "hero image loads under CSP");
check(home.opacity === "1", "hero image styles applied (no inline-style block)", `opacity ${home.opacity}`);
check(home.fontLoaded, "web font variable resolved");
check(home.hasButton, "appointment button present");

const modal = await b.evaluate(`
  const btn = document.querySelector(".hero-book-btn");
  btn.click();
  await new Promise((r) => setTimeout(r, 600));
  const dialog = document.querySelector(".modal, [role='dialog']");
  const visible = !!dialog && dialog.getBoundingClientRect().height > 0;
  const wa = document.querySelector("a[href^='https://wa.me']")?.href ?? "";
  const close = document.querySelector(".modal-close, [aria-label*='Close']");
  if (close) close.click();
  await new Promise((r) => setTimeout(r, 300));
  return JSON.stringify({ visible, wa: wa.slice(0, 40), closed: !dialog || dialog.getBoundingClientRect().height === 0 });
`);
const modalState = JSON.parse(modal);
check(modalState.visible, "appointment modal opens (client JS runs)");
check(modalState.wa.startsWith("https://wa.me"), "WhatsApp hand-off link intact");
check(modalState.closed, "appointment modal closes");

/* ------------------- the overlay is the only booking path --------------- */

const booking = JSON.parse(
  await b.evaluate(`
    const stale = [...document.querySelectorAll("a[href*='booking.php']")];
    const openFrom = async (selector) => {
      const el = document.querySelector(selector);
      if (!el) return "missing";
      el.click();
      await new Promise((r) => setTimeout(r, 500));
      const dialog = document.querySelector("[role='dialog']");
      const open = !!dialog && dialog.getBoundingClientRect().height > 0;
      document.querySelector(".modal-close")?.click();
      await new Promise((r) => setTimeout(r, 300));
      return open ? "open" : "closed";
    };
    return JSON.stringify({
      staleLinks: stale.length,
      nav: await openFrom(".nav-cta-btn"),
      ctaBand: await openFrom(".cta-band-action"),
      serviceCard: await openFrom(".service-card-cta-block a"),
      footer: await (async () => {
        const link = [...document.querySelectorAll(".hwf-col a")].find((a) =>
          /book appointment/i.test(a.textContent),
        );
        if (!link) return "missing";
        link.click();
        await new Promise((r) => setTimeout(r, 500));
        const dialog = document.querySelector("[role='dialog']");
        const open = !!dialog && dialog.getBoundingClientRect().height > 0;
        document.querySelector(".modal-close")?.click();
        return open ? "open" : "closed";
      })(),
    });
  `),
);
check(booking.staleLinks === 0, "no link points at the old booking page", `${booking.staleLinks} found`);
check(booking.nav === "open", "navbar Book Appointment opens the overlay", booking.nav);
check(booking.ctaBand === "open", "closing CTA band opens the overlay", booking.ctaBand);
check(booking.serviceCard === "open", "service card CTA opens the overlay", booking.serviceCard);
check(booking.footer === "open", "footer Book Appointment opens the overlay", booking.footer);

/* --------------------------------- journal ------------------------------- */

await b.goto(`${BASE}/blog`);
await sleep(1500);
const blog = JSON.parse(
  await b.evaluate(`
    const cards = document.querySelectorAll(".blog-featured-card, .blog-card-link, .blog-card").length;
    const link = document.querySelector(".blog-filter-pill");
    return JSON.stringify({ cards, hasFilter: !!link });
  `),
);
check(blog.cards > 0, "journal renders under CSP", `${blog.cards} cards`);
check(blog.hasFilter, "journal filter control present");

// The article CTA has to reach the same overlay from a different page.
const articleHref = await b.evaluate(
  `return document.querySelector("a[href^='/blog/']")?.href ?? "";`,
);
if (articleHref) {
  await b.goto(articleHref);
  await sleep(1500);
  const article = JSON.parse(
    await b.evaluate(`
      const cta = document.querySelector(".blog-article-cta-btn");
      if (!cta) return JSON.stringify({ present: false });
      cta.click();
      await new Promise((r) => setTimeout(r, 600));
      const dialog = document.querySelector("[role='dialog']");
      const open = !!dialog && dialog.getBoundingClientRect().height > 0;
      document.querySelector(".modal-close")?.click();
      return JSON.stringify({ present: true, open });
    `),
  );
  check(article.present, "article CTA present");
  check(article.open, "article CTA opens the overlay");
}

/* ------------------------------- admin login ----------------------------- */

await b.goto(`${BASE}/admin/login`);
await sleep(1500);
const loginPresent = await b.evaluate(
  `return !!document.querySelector("#login-email") && !!document.querySelector("#login-password");`,
);
check(loginPresent, "admin login form renders under CSP");

const submitted = await b.evaluate(`
  document.querySelector("#login-email").value = "admin@noidaorthopedicclinic.com";
  document.querySelector("#login-password").value = "definitely-not-the-password";
  const form = document.querySelector("form");
  form.requestSubmit();
  await new Promise((r) => setTimeout(r, 2500));
  const text = document.body.innerText.toLowerCase();
  return JSON.stringify({ stillHere: text.includes("sign in") || text.includes("password"), hasError: /incorrect|invalid|wrong|failed/.test(text) });
`);
check(JSON.parse(submitted).hasError, "server action responds under CSP (wrong password rejected)");

/* --------------------------------- verdict ------------------------------- */

const cspProblems = problems.filter((p) => /content security policy|refused to/i.test(p));
const other = problems.filter((p) => !/content security policy|refused to/i.test(p));

for (const r of results) {
  if (!r.pass) console.log(`FAIL  ${r.name}${r.note ? ` — ${r.note}` : ""}`);
}
console.log(`\n${results.filter((r) => r.pass).length}/${results.length} browser checks passed`);
console.log(`CSP violations: ${cspProblems.length}`);
for (const p of cspProblems.slice(0, 8)) console.log(`  ${p}`);
if (other.length) {
  console.log(`Other console noise: ${other.length}`);
  for (const p of other.slice(0, 6)) console.log(`  ${p}`);
}

await b.close();
process.exit(results.every((r) => r.pass) && cspProblems.length === 0 ? 0 : 1);
