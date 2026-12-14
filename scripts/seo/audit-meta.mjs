/**
 * Prints the metadata a page actually serves, for a launch audit.
 *
 *   node scripts/seo/audit-meta.mjs [origin]
 *
 * Read-only: it fetches, it never writes.
 */

const ORIGIN = process.argv[2] ?? "http://127.0.0.1:3124";

const decode = (value) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const meta = (html, pattern) => {
  const match = html.match(pattern);
  return match ? decode(match[1]) : null;
};

const ROUTES = [
  "/",
  "/blog",
  "/privacy",
  "/terms",
  "/admin",
  "/does-not-exist",
  "/blog/does-not-exist",
];

const ASSETS = [
  "/favicon.ico",
  "/icon.png",
  "/apple-icon.png",
  "/opengraph-image",
  "/robots.txt",
  "/sitemap.xml",
  "/llms.txt",
];

const show = async (path) => {
  const response = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  const type = response.headers.get("content-type") ?? "";
  const html = type.includes("text/html") ? await response.text() : "";
  const row = {
    path,
    status: response.status,
    location: response.headers.get("location"),
    type,
    title: meta(html, /<title>([^<]*)<\/title>/),
    description: meta(html, /<meta name="description" content="([^"]*)"/),
    canonical: meta(html, /<link rel="canonical" href="([^"]*)"/),
    robots: meta(html, /<meta name="robots" content="([^"]*)"/),
    ogTitle: meta(html, /<meta property="og:title" content="([^"]*)"/),
    ogDescription: meta(html, /<meta property="og:description" content="([^"]*)"/),
    ogImage: meta(html, /<meta property="og:image" content="([^"]*)"/),
    ogUrl: meta(html, /<meta property="og:url" content="([^"]*)"/),
    twitterCard: meta(html, /<meta name="twitter:card" content="([^"]*)"/),
    twitterImage: meta(html, /<meta name="twitter:image" content="([^"]*)"/),
    h1: meta(html, /<h1[^>]*>([\s\S]*?)<\/h1>/)?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ?? null,
    jsonLd: (html.match(/application\/ld\+json/g) ?? []).length,
  };
  console.log(JSON.stringify(row, null, 2));
  return row;
};

for (const path of ROUTES) await show(path);
for (const path of ASSETS) {
  const response = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
  console.log(
    JSON.stringify({
      asset: path,
      status: response.status,
      type: response.headers.get("content-type"),
      bytes: (await response.arrayBuffer()).byteLength,
    }),
  );
}
