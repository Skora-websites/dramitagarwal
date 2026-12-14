/**
 * Crawl the public pages and report every internal link, its status and the
 * accessible name. Read-only.
 *
 *   node scripts/seo/crawl-links.mjs [origin]
 */

const ORIGIN = process.argv[2] ?? "http://127.0.0.1:3124";
const seen = new Map();

async function fetchPage(path) {
  const response = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  const type = response.headers.get("content-type") ?? "";
  const html = type.includes("text/html") ? await response.text() : "";
  return { response, html };
}

const decode = (value) =>
  value.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

const START = ["/", "/blog", "/privacy", "/terms"];
const pages = [...START];

for (const path of pages) {
  const { html } = await fetchPage(path);
  for (const match of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const href = match[1].match(/href="([^"]*)"/)?.[1];
    if (!href) continue;
    const inner = match[2];
    const alt = inner.match(/alt="([^"]*)"/)?.[1] ?? "";
    const label = decode(`${inner.replace(/<[^>]*>/g, " ")} ${alt}`)
      .replace(/\s+/g, " ")
      .trim();
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const clean = href.split("#")[0];
    if (!clean) continue;
    if (!seen.has(clean)) {
      const { response } = await fetchPage(clean);
      seen.set(clean, {
        href: clean,
        status: response.status,
        location: response.headers.get("location"),
      });
    }
    if (/\/(blog|privacy|terms)$/.test(clean) && !pages.includes(clean)) pages.push(clean);
    if (!label) console.log(`EMPTY LINK TEXT on ${path}: ${clean}`);
  }
}

console.table([...seen.values()]);

for (const suffix of ["/blog/", "//", "/index.html", "/blog//", "/./blog", "/%2E/blog"]) {
  const { response } = await fetchPage(suffix);
  console.log(
    suffix,
    response.status,
    response.headers.get("location") ?? "",
  );
}
