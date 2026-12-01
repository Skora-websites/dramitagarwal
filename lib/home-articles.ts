import fs from "node:fs";
import path from "node:path";
import { blogPostsFull, type BlogPostFull } from "@/lib/blog-content";

/** How many cards the home page journal block shows. */
export const HOME_ARTICLE_COUNT = 3;

/** Slugs picked in /admin, stored as JSON so no rebuild is needed. */
const DATA_FILE = path.join(process.cwd(), "data", "home-articles.json");

export function readFeaturedSlugs(): string[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as {
      slugs?: unknown;
    };
    if (!Array.isArray(parsed.slugs)) return [];
    return parsed.slugs
      .filter((slug): slug is string => typeof slug === "string")
      .filter((slug) => blogPostsFull.some((post) => post.slug === slug))
      .slice(0, HOME_ARTICLE_COUNT);
  } catch {
    return [];
  }
}

/** The chosen posts first, padded with the newest journal pieces. */
export function getHomeArticles(): BlogPostFull[] {
  const chosen = readFeaturedSlugs()
    .map((slug) => blogPostsFull.find((post) => post.slug === slug))
    .filter((post): post is BlogPostFull => Boolean(post));

  const rest = blogPostsFull.filter(
    (post) => !chosen.some((picked) => picked.slug === post.slug),
  );

  return [...chosen, ...rest].slice(0, HOME_ARTICLE_COUNT);
}

/** Persist the selection (validated, de-duped, capped). Returns what was saved. */
export function saveFeaturedSlugs(slugs: string[]): string[] {
  const clean = Array.from(new Set(slugs))
    .filter((slug) => blogPostsFull.some((post) => post.slug === slug))
    .slice(0, HOME_ARTICLE_COUNT);

  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify({ slugs: clean }, null, 2)}\n`, "utf8");
  fs.renameSync(tmp, DATA_FILE);

  return clean;
}
