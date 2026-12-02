/**
 * Accessibility, responsive and link audit.
 *
 * Drives the real pages in headless Edge and checks the things an automated
 * scanner is actually reliable at: alternative text, accessible names, labels,
 * heading structure, target sizes, focus visibility, text contrast, horizontal
 * overflow and dead internal links. It complements `npm run seo:check`; neither
 * one replaces a keyboard or screen-reader pass.
 *
 * Usage:
 *   npm run check:quality                       # http://127.0.0.1:3011
 *   node scripts/quality/audit.mjs http://127.0.0.1:3010
 */

import { launch } from "../../tests/blog/cdp.mjs";

const BASE = (process.argv[2] ?? process.env.SEO_BASE ?? "http://127.0.0.1:3011").replace(/\/+$/, "");
const NARROW = 320;
const DESKTOP = 1280;

const results = [];
let group = "";
const fail = (where, what) => results.push({ where, what });
const heading = (name) => {
  group = name;
  console.log(`\n${name}`);
};
const report = (name, problems) => {
  const label = `${name}`;
  if (problems.length === 0) {
    console.log(`  PASS  ${label}`);
    return;
  }
  console.log(`  FAIL  ${label} — ${problems.length}`);
  for (const problem of problems.slice(0, 12)) {
    console.log(`        · ${problem}`);
    fail(group, `${label}: ${problem}`);
  }
  if (problems.length > 12) console.log(`        · … ${problems.length - 12} more`);
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs inside the page: returns every finding for the current document. */
const IN_PAGE_AUDIT = String.raw`
  const visible = (el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none" && Number(style.opacity) > 0.05;
  };
  const name = (el) => {
    const aria = el.getAttribute("aria-label")?.trim();
    if (aria) return aria;
    const labelledby = el.getAttribute("aria-labelledby");
    if (labelledby) {
      const text = labelledby.split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim() ?? "").join(" ").trim();
      if (text) return text;
    }
    if (el.tagName === "IMG") return (el.getAttribute("alt") ?? "").trim();
    const own = (el.textContent ?? "").replace(/\s+/g, " ").trim();
    if (own) return own;
    const inner = [...el.querySelectorAll("img[alt], svg title")].map((node) => (node.getAttribute("alt") ?? node.textContent ?? "").trim()).filter(Boolean).join(" ");
    return inner || (el.getAttribute("title") ?? "").trim();
  };
  const describe = (el) => {
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" && el.className ? "." + el.className.split(/\s+/).slice(0, 2).join(".") : "";
    const text = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    return "<" + el.tagName.toLowerCase() + id + cls + ">" + (text ? " “" + text + "”" : "");
  };
  const parse = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(",").map((n) => Number(n.trim()));
    return { r, g, b, a };
  };
  const luminance = ({ r, g, b }) => {
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const backgroundOf = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const style = getComputedStyle(node);
      const bg = parse(style.backgroundColor);
      if (bg && bg.a >= 0.95) return bg;
      if (style.backgroundImage !== "none") return null; // cannot judge over a photo
      node = node.parentElement;
    }
    const root = parse(getComputedStyle(document.body).backgroundColor);
    return root && root.a >= 0.95 ? root : { r: 255, g: 255, b: 255, a: 1 };
  };

  const findings = { alt: [], names: [], labels: [], headings: [], targets: [], focus: [], contrast: [], overflow: [], landmarks: [] };

  // Images
  for (const img of document.querySelectorAll("img")) {
    if (!img.hasAttribute("alt")) findings.alt.push("no alt attribute: " + describe(img) + " src=" + img.currentSrc);
    else if (img.alt.trim() === "" && img.getAttribute("aria-hidden") !== "true" && !img.closest("[aria-hidden='true']")) {
      const decorative = img.alt === "" && img.closest("figure") === null;
      if (!decorative) findings.alt.push("empty alt on a figure image: " + describe(img));
    }
    if (/^(image|photo|picture|graphic|img|logo)$/i.test(img.alt.trim())) findings.alt.push("unhelpful alt “" + img.alt + "”: " + describe(img));
  }

  // Interactive elements need an accessible name.
  const interactive = [...document.querySelectorAll("a[href], button, [role='button'], input:not([type='hidden']), select, textarea")];
  for (const el of interactive) {
    if (!visible(el)) continue;
    if (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA") continue; // covered by labels
    if (!name(el)) findings.names.push("no accessible name: " + describe(el));
  }

  // Every public form control needs a label or an aria-label.
  for (const field of document.querySelectorAll("input:not([type='hidden']), select, textarea")) {
    if (!visible(field)) continue;
    const id = field.id;
    const labelled = id && document.querySelector("label[for='" + id + "']");
    const wrapped = field.closest("label");
    if (!labelled && !wrapped && !field.getAttribute("aria-label") && !field.getAttribute("aria-labelledby")) {
      findings.labels.push("no label: " + describe(field));
    }
  }

  // Heading structure
  const h1s = [...document.querySelectorAll("h1")].filter(visible);
  if (h1s.length !== 1) findings.headings.push("expected one h1, found " + h1s.length);
  let last = 0;
  for (const node of document.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    if (!visible(node)) continue;
    const level = Number(node.tagName[1]);
    if (last && level > last + 1) findings.headings.push("jump h" + last + " → h" + level + ": " + describe(node));
    last = level;
  }

  // WCAG 2.2 AA 2.5.8 target size (24 × 24 CSS px, with the inline exception).
  for (const el of interactive) {
    if (!visible(el)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width >= 24 && rect.height >= 24) continue;
    const style = getComputedStyle(el);
    const inline = style.display === "inline" && el.closest("p, li, span, small");
    if (inline) continue;
    findings.targets.push(Math.round(rect.width) + "×" + Math.round(rect.height) + ": " + describe(el));
  }

  // Text contrast (AA: 4.5 normal, 3.0 large).
  const hiddenFromSight = (el) => {
    if (el.closest(".visually-hidden, .hwf-sr, .sr-only, .admin-sr")) return true;
    const style = getComputedStyle(el);
    return (style.position === "absolute" && Number.parseFloat(style.width) <= 1) || style.clipPath === "inset(50%)";
  };
  // White text on a photo reads fine even though the card behind it is light, and
  // computed colours cannot see the photo — so anything overlapped by a painted
  // image is left to the manual pass.
  const overImage = (el) => {
    const rect = el.getBoundingClientRect();
    const covers = (node) => {
      const box = node.getBoundingClientRect();
      return box.width > 40 && box.height > 40 && box.left < rect.right && box.right > rect.left && box.top < rect.bottom && box.bottom > rect.top;
    };
    for (const node of document.querySelectorAll("img, picture, video, canvas, [style*='background-image'], .article-card-overlay")) {
      const style = getComputedStyle(node);
      if (node.tagName === "IMG" && style.position === "static") continue;
      if (node.tagName !== "IMG" && style.backgroundImage === "none" && node.tagName !== "CANVAS" && node.tagName !== "VIDEO" && !node.classList.contains("article-card-overlay")) continue;
      if (covers(node)) return true;
    }
    return false;
  };
  const textNodes = [...document.querySelectorAll("p, li, h1, h2, h3, h4, h5, h6, a, button, span, label, td, th, time, strong, em, small, figcaption, blockquote, div")]
    .filter((el) => visible(el) && !hiddenFromSight(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1));
  const seen = new Set();
  for (const el of textNodes) {
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ");
    if (text.length < 2) continue;
    const style = getComputedStyle(el);
    if (Number(style.opacity) < 0.6) continue;
    if (overImage(el)) continue;
    const fg = parse(style.color);
    const bg = backgroundOf(el);
    if (!fg || !bg) continue;
    const size = Number.parseFloat(style.fontSize);
    const bold = Number(style.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const needed = large ? 3 : 4.5;
    const got = ratio(fg, bg);
    if (got + 0.05 < needed) {
      const key = describe(el) + got.toFixed(2);
      if (seen.has(key)) continue;
      seen.add(key);
      findings.contrast.push(got.toFixed(2) + ":1 (need " + needed + ":1, " + Math.round(size) + "px): " + describe(el));
    }
  }

  // Landmarks and language
  if (!document.documentElement.lang) findings.landmarks.push("html has no lang");
  if (!document.querySelector("main")) findings.landmarks.push("no <main> landmark");

  // Horizontal overflow
  const doc = document.documentElement;
  if (doc.scrollWidth - doc.clientWidth > 1) {
    const wide = [...document.querySelectorAll("body *")]
      .filter((el) => visible(el) && el.getBoundingClientRect().right > doc.clientWidth + 1)
      .slice(0, 4)
      .map(describe);
    findings.overflow.push("page scrolls sideways by " + (doc.scrollWidth - doc.clientWidth) + "px" + (wide.length ? " — " + wide.join(", ") : ""));
  }

  return JSON.stringify(findings);
`;

const IN_PAGE_FOCUS = String.raw`
  const style = (el) => {
    const s = getComputedStyle(el);
    return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.textDecorationLine, s.opacity].join("|");
  };
  const targets = [...document.querySelectorAll("a[href], button, input:not([type='hidden']), select, textarea, [tabindex]:not([tabindex='-1'])")]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    })
    .slice(0, 80);
  window.__focusAudit = { targets, before: targets.map(style), index: 0 };
  return "ready";
`;

/** Tab through the page and check the focused element actually looks different. */
async function focusAudit() {
  await browser.evaluate(`
    const style = (el) => {
      const s = getComputedStyle(el);
      return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.textDecorationLine, s.opacity].join("|");
    };
    const targets = [...document.querySelectorAll("a[href], button, input:not([type='hidden']), select, textarea, [tabindex]:not([tabindex='-1'])")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
    window.__fa = { targets, before: targets.map(style) };
    return 1;
  `);
  const seen = new Set();
  const missing = [];
  for (let step = 0; step < 45; step++) {
    await browser.send("Input.dispatchKeyEvent", { type: "rawKeyDown", windowsVirtualKeyCode: 9, key: "Tab", code: "Tab" }, browser.sessionId);
    await browser.send("Input.dispatchKeyEvent", { type: "keyUp", windowsVirtualKeyCode: 9, key: "Tab", code: "Tab" }, browser.sessionId);
    const state = await browser.evaluate(`
      const style = (el) => {
        const s = getComputedStyle(el);
        return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.backgroundColor, s.textDecorationLine, s.opacity].join("|");
      };
      const el = document.activeElement;
      if (!el || el === document.body) return JSON.stringify(null);
      const index = window.__fa.targets.indexOf(el);
      if (index === -1) return JSON.stringify(null);
      const label = (el.getAttribute("aria-label") || el.textContent || el.name || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
      return JSON.stringify({ index, same: style(el) === window.__fa.before[index], label, tag: el.tagName.toLowerCase() });
    `);
    if (!state) break;
    const focused = JSON.parse(state);
    if (!focused || seen.has(focused.index)) continue;
    seen.add(focused.index);
    if (focused.same) missing.push(`no visible focus change: <${focused.tag}> ${focused.label}`);
  }
  await browser.evaluate("document.activeElement?.blur(); window.scrollTo(0, 0); return 1;");
  return missing;
}

const browser = await launch({ port: 9333 });
const auditAt = async (url) => {
  await browser.goto(url);
  await sleep(500);
  return JSON.parse(await browser.evaluate(IN_PAGE_AUDIT));
};

const setWidth = async (width) => {
  await browser.send(
    "Emulation.setDeviceMetricsOverride",
    { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 },
    browser.sessionId,
  );
};

/* ------------------------------- the pages ------------------------------- */

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const sitemapPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
  const loc = match[1];
  return loc.startsWith(BASE) ? loc.slice(BASE.length) || "/" : new URL(loc).pathname;
});
const pages = [...new Set(["/", ...sitemapPaths])];

const published = sitemapPaths.find((path) => path.startsWith("/blog/"));
const contactPages = ["/privacy", "/terms"].filter((path) => !pages.includes(path));

console.log(`Auditing ${BASE} — ${pages.length} indexable pages${contactPages.length ? " + " + contactPages.join(", ") : ""}`);

const allInternalLinks = new Set();
const allExternalLinks = new Set();

for (const page of [...pages, ...contactPages, "/this-page-does-not-exist"]) {
  const url = `${BASE}${page}`;
  heading(`Page ${page}`);

  await setWidth(DESKTOP);
  const desktop = await auditAt(url);
  report("images have usable alternative text", desktop.alt);
  report("interactive elements have accessible names", desktop.names);
  report("form controls have labels", desktop.labels);
  report("heading structure", desktop.headings);
  report("targets are at least 24×24 px", desktop.targets);
  report("text meets AA contrast", desktop.contrast);
  report("landmarks and language", desktop.landmarks);

  report("keyboard focus is visible", await focusAudit());

  await setWidth(NARROW);
  await sleep(350);
  const narrow = await auditAt(url);
  report(`no horizontal overflow at ${NARROW}px`, narrow.overflow);
  report(`targets at ${NARROW}px are at least 24×24 px`, narrow.targets);

  const links = await browser.evaluate(`
    const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.href);
    return JSON.stringify({ hrefs, base: location.origin });
  `);
  const parsed = JSON.parse(links);
  for (const href of parsed.hrefs) {
    if (href.startsWith("#") || href.startsWith("javascript:")) continue;
    if (new URL(href).origin === parsed.base) allInternalLinks.add(new URL(href).pathname);
    else if (/^https?:/.test(href)) allExternalLinks.add(href);
  }
}

/* ----------------------------- link integrity ---------------------------- */

heading("Internal links");

const broken = [];
// The probe URL is fetched separately below and is meant to 404.
allInternalLinks.delete("/this-page-does-not-exist");
for (const path of allInternalLinks) {
  const response = await fetch(`${BASE}${path}`, { redirect: "manual" });
  if (response.status >= 400) broken.push(`${response.status} ${path}`);
}
report(`${allInternalLinks.size} internal targets resolve`, broken);

const notFound = await fetch(`${BASE}/this-page-does-not-exist`, { redirect: "manual" });
report("unknown paths return 404", notFound.status === 404 ? [] : [`status ${notFound.status}`]);

const legalMissing = [];
for (const path of ["/privacy", "/terms"]) {
  const response = await fetch(`${BASE}${path}`, { redirect: "manual" });
  if (response.status !== 200) legalMissing.push(`${response.status} ${path}`);
}
report("privacy and terms pages are published", legalMissing);

heading("External links");
console.log(
  `  INFO  ${allExternalLinks.size} external destinations referenced: ${[...allExternalLinks].sort().join(", ")}`,
);

/* -------------------------------- summary -------------------------------- */

const failures = results.length;
const checks = results.length === 0 ? "no failures" : `${failures} findings in ${new Set(results.map((r) => r.where)).size} groups`;
console.log(`\n${failures === 0 ? "All automated quality checks passed" : failures + " findings"} — ${checks}`);
await browser.close();
process.exit(failures === 0 ? 0 : 1);
