/**
 * Crawler / server-file validation.
 *
 *   node scripts/seo/validate.mjs [baseUrl]
 *
 * Checks what a crawler, a browser and a security scanner actually receive:
 * status codes, content types, headers, sitemap↔canonical agreement, every
 * link in llms.txt (anchors included), and the 404 contracts. No dependencies,
 * no third-party service — plain fetch against a running server.
 */

const BASE = (process.argv[2] ?? process.env.SEO_BASE ?? "http://127.0.0.1:3011").replace(/\/+$/, "");
const CANONICAL_HOST = process.env.SEO_HOST ?? "sportswaladoctor.com";

const results = [];
const ok = (name, note = "") => results.push({ pass: true, name, note });
const bad = (name, note) => results.push({ pass: false, name, note });
const check = (cond, name, note = "") => (cond ? ok(name, note) : bad(name, note));

const get = async (path, opts = {}) => {
  const res = await fetch(BASE + path, { redirect: "manual", ...opts });
  const body = opts.method === "HEAD" ? "" : await res.text();
  return { res, body, status: res.status, headers: res.headers };
};

/* ---------------------------- endpoint matrix ---------------------------- */

const endpoints = [
  ["/", 200, "text/html"],
  ["/blog", 200, "text/html"],
  ["/robots.txt", 200, "text/plain"],
  ["/sitemap.xml", 200, "xml"],
  ["/llms.txt", 200, "text/plain"],
  ["/llm.txt", 200, "text/plain"],
  ["/.well-known/security.txt", 200, "text/plain"],
  ["/favicon.ico", 200, ""],
  ["/icon.png", 200, "image/"],
  ["/apple-icon.png", 200, "image/"],
  ["/admin", 307, ""],
  ["/admin/login", 200, "text/html"],
];

for (const [path, wantStatus, wantType] of endpoints) {
  const { res, status } = await get(path);
  const type = res.headers.get("content-type") ?? "";
  check(status === wantStatus, `${path} → ${wantStatus}`, `got ${status}`);
  if (wantType) {
    check(type.includes(wantType), `${path} content-type`, `got ${type}`);
  }
}

/* ------------------------------ security headers ------------------------- */

{
  const { headers } = await get("/");
  const want = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    "strict-transport-security": "max-age=31536000",
    "content-security-policy": "default-src 'self'",
  };
  for (const [key, value] of Object.entries(want)) {
    const got = headers.get(key) ?? "";
    check(got.includes(value), `header ${key}`, got ? `got ${got.slice(0, 80)}` : "missing");
  }
  check(!headers.has("x-powered-by"), "no X-Powered-By", "framework fingerprint removed");

  const csp = headers.get("content-security-policy") ?? "";
  for (const directive of ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"]) {
    check(csp.includes(directive), `CSP has ${directive}`);
  }
  check(!csp.includes("unsafe-eval"), "CSP has no unsafe-eval");

  const admin = await get("/admin");
  check(
    (admin.headers.get("x-robots-tag") ?? "").includes("noindex"),
    "X-Robots-Tag noindex on /admin",
  );
  check(
    (admin.headers.get("cache-control") ?? "").includes("no-store"),
    "/admin is not cacheable",
  );
}

/* -------------------------------- 404 rules ------------------------------ */

{
  const page = await get("/this-page-does-not-exist");
  check(page.status === 404, "unknown page returns 404", `got ${page.status}`);
  check(
    page.body.includes("This page does not exist."),
    "unknown page renders the branded 404",
  );
  check(
    (page.body.match(/<meta name="robots"[^>]*>/g) ?? []).some((m) => m.includes("noindex")),
    "404 page is noindex",
  );

  const asset = await get("/_next/static/chunks/does-not-exist.js");
  check(asset.status === 404, "missing JS returns 404", `got ${asset.status}`);
  check(
    !(asset.headers.get("content-type") ?? "").includes("text/html"),
    "missing JS is not HTML",
    asset.headers.get("content-type") ?? "",
  );

  const image = await get("/images/does-not-exist.png");
  check(image.status === 404, "missing image returns 404", `got ${image.status}`);
}

/* --------------------------------- robots -------------------------------- */

{
  const { body } = await get("/robots.txt");
  check(/user-agent:\s*\*/i.test(body), "robots.txt has a wildcard user-agent");
  check(!/^disallow:\s*\/\s*$/im.test(body), "robots.txt does not block the whole site");
  check(
    body.includes(`Sitemap: https://${CANONICAL_HOST}/sitemap.xml`),
    "robots.txt points at the canonical sitemap",
  );
  check(
    !/disallow:\s*\/_next\//i.test(body),
    "robots.txt leaves CSS/JS fetchable",
  );
  check(
    !/disallow:\s*\/admin/i.test(body),
    "robots.txt does not hide /admin from the noindex directive",
  );
  check(
    !/^host:/im.test(body),
    "robots.txt has no obsolete Host directive",
  );
}

/* ------------------------------ security.txt ----------------------------- */

{
  const { body, headers } = await get("/.well-known/security.txt");
  const field = (name) =>
    (body.match(new RegExp(`^${name}:\\s*(.+)$`, "im")) ?? [])[1]?.trim() ?? "";

  const contact = field("Contact");
  check(/^mailto:[^\s@]+@[^\s@]+$/.test(contact), "security.txt has a mail contact", contact || "missing");
  const expires = Date.parse(field("Expires"));
  check(
    !Number.isNaN(expires) && expires > Date.now(),
    "security.txt Expires is a future date",
    field("Expires") || "missing",
  );
  check(
    field("Canonical") === `https://${CANONICAL_HOST}/.well-known/security.txt`,
    "security.txt Canonical points at the served URL",
    field("Canonical"),
  );
  check(Boolean(field("Preferred-Languages")), "security.txt names preferred languages");
  check(
    (headers.get("cache-control") ?? "").includes("max-age"),
    "security.txt is cacheable but not for a year",
    headers.get("cache-control") ?? "missing",
  );
}

/* -------------------------------- sitemap -------------------------------- */

const sitemapUrls = [];
{
  const { body } = await get("/sitemap.xml");
  check(body.startsWith("<?xml"), "sitemap.xml is XML");

  const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  sitemapUrls.push(...locs);
  check(locs.length > 0, "sitemap has URLs", `${locs.length} entries`);
  check(
    // The home URL is the bare origin (it matches its canonical exactly), so
    // allow that one form as well as prefixed paths.
    locs.every(
      (url) =>
        url === `https://${CANONICAL_HOST}` || url.startsWith(`https://${CANONICAL_HOST}/`),
    ),
    "every sitemap URL is on the canonical host",
  );
  check(new Set(locs).size === locs.length, "no duplicate sitemap URLs");
  check(
    !locs.some((url) => url.includes("/admin") || url.includes("/api/")),
    "no private routes in the sitemap",
  );

  const lastmods = [...body.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  check(
    lastmods.every((value) => !Number.isNaN(Date.parse(value))),
    "every lastmod is a valid date",
  );
}

/* ----------------- sitemap ↔ page canonical ↔ indexability ---------------- */

for (const url of sitemapUrls) {
  const path = url.replace(`https://${CANONICAL_HOST}`, "") || "/";
  const { status, body } = await get(path);
  check(status === 200, `sitemap URL live: ${path}`, `got ${status}`);
  const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
  const expected = url === `https://${CANONICAL_HOST}/` ? `https://${CANONICAL_HOST}` : url;
  check(
    canonical === expected || canonical === `${expected}/`,
    `canonical agrees with sitemap: ${path}`,
    canonical ? `canonical ${canonical}` : "no canonical",
  );
  const robots = body.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? "";
  check(
    !robots.includes("noindex"),
    `sitemap page is indexable: ${path}`,
    robots || "no robots meta",
  );
}

/* -------------------------------- llms.txt ------------------------------- */

{
  const { body, status } = await get("/llms.txt");
  check(status === 200, "llms.txt is served");
  check(/^# .+/m.test(body), "llms.txt starts with an H1");
  check(/^> /m.test(body), "llms.txt has the summary blockquote");
  check(body.includes("## Optional"), "llms.txt has an Optional section");

  const links = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
  check(links.length > 0, "llms.txt links to pages", `${links.length} links`);
  check(
    links.every((href) => href.startsWith(`https://${CANONICAL_HOST}`)),
    "every llms.txt link is on the canonical host",
  );

  const pages = new Map();
  for (const href of links) {
    const target = new URL(href);
    const path = target.pathname || "/";
    if (!pages.has(path)) {
      const { status: pageStatus } = await get(path);
      pages.set(path, pageStatus);
    }
    check(pages.get(path) === 200, `llms.txt link resolves: ${href}`, `parent ${path} → ${pages.get(path)}`);

    if (target.hash) {
      if (!pages.has(`__body${path}`)) {
        const { body: pageBody } = await get(path);
        pages.set(`__body${path}`, pageBody);
      }
      const pageBody = pages.get(`__body${path}`);
      const id = target.hash.slice(1);
      check(
        pageBody.includes(`id="${id}"`),
        `llms.txt anchor exists: ${href}`,
        `no #${id} in ${path}`,
      );
    }
  }

  check(
    !/example\.com|yourdomain|localhost/i.test(body),
    "llms.txt has no placeholder host",
  );
}

/* ---------------------------------- report ------------------------------- */

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  if (!r.pass) console.log(`FAIL  ${r.name}${r.note ? ` — ${r.note}` : ""}`);
}
console.log(
  `\n${results.length - failed.length}/${results.length} checks passed` +
    (failed.length ? ` — ${failed.length} FAILED` : ""),
);
process.exit(failed.length ? 1 : 0);
