import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"]);

function walk(dir: string, prefix: string): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries.flatMap((entry) => {
    const full = path.join(dir, entry.name);
    const urlPath = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) return walk(full, urlPath);
    return IMAGE_EXT.has(path.extname(entry.name).toLowerCase()) ? [urlPath] : [];
  });
}

/**
 * Every image the panel can point at: the site's own library plus anything
 * uploaded through the panel. Read from disk so the picker never lies about
 * what exists.
 */
export function listImages(): string[] {
  const images = walk(path.join(PUBLIC_DIR, "images"), "/images");
  const uploads = walk(path.join(PUBLIC_DIR, "admin-uploads"), "/admin-uploads");
  return [...uploads.sort().reverse(), ...images.sort()];
}
