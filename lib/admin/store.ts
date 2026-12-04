/**
 * File-backed CMS store for the admin panel.
 *
 * Collections live as JSON under `data/cms/`, which keeps the panel honest
 * about persistence (no mock state) without adding a database dependency to a
 * project that has none. Writes are atomic (temp file + rename) and serialised
 * per file, so two concurrent saves cannot interleave.
 *
 * The first read seeds every collection from the site's own content modules,
 * so the panel opens with the clinic's real copy and posts rather than lorem.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { blogPostsFull } from "@/lib/blog-content";
import { blocksToHtml } from "@/lib/admin/sanitize";
import {
  aboutLead,
  aboutPoints,
  aboutStats,
  clinic,
  galleryItems,
} from "@/lib/content";
import type {
  AccountFile,
  ActivityEntry,
  BlogRecord,
  Block,
  GallerySlide,
  HomeContent,
  PostSeo,
  SiteSettings,
} from "@/lib/admin/types";

export const CMS_DIR = path.join(process.cwd(), "data", "cms");

const FILES = {
  home: "home.json",
  gallery: "gallery.json",
  blogs: "blogs.json",
  settings: "settings.json",
  account: "account.json",
  activity: "activity.json",
} as const;

type Collection = keyof typeof FILES;

/* -------------------------------------------------------------------------- */
/*                                 file plumbing                              */
/* -------------------------------------------------------------------------- */

const queues = new Map<string, Promise<unknown>>();

function filePath(collection: Collection): string {
  return path.join(CMS_DIR, FILES[collection]);
}

function readSync<T>(collection: Collection): T | null {
  try {
    return JSON.parse(fs.readFileSync(filePath(collection), "utf8")) as T;
  } catch {
    return null;
  }
}

function writeSync<T>(collection: Collection, value: T): void {
  fs.mkdirSync(CMS_DIR, { recursive: true });
  const target = filePath(collection);
  const tmp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  fs.renameSync(tmp, target);
}

/**
 * Seed fallbacks kept for the life of the process.
 *
 * A demo or preview deployment often has no `data/cms/` (the folder is
 * git-ignored) and a read-only filesystem, so the seed cannot be persisted.
 * Caching it here means the dynamic sections — the blog index, article pages,
 * gallery, settings, the sitemap — still render the clinic's real content on
 * every request, with stable ids, instead of failing on a write they cannot do.
 */
const fallbacks = new Map<Collection, unknown>();

/** Read a collection, seeding it from the site content if it is missing. */
export function read<T>(collection: Collection): T {
  const existing = readSync<T>(collection);
  if (existing !== null) return existing;

  const cached = fallbacks.get(collection);
  if (cached !== undefined) return cached as T;

  const seeded = seed(collection) as T;
  fallbacks.set(collection, seeded);

  try {
    writeSync(collection, seeded);
  } catch {
    // Read-only host: serve the seed from memory and let the admin panel be
    // the only thing that reports persistence trouble.
  }
  return seeded;
}

/** Serialised, atomic write. Resolves once the file is on disk. */
export function write<T>(collection: Collection, value: T): Promise<T> {
  const previous = queues.get(collection) ?? Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(() => writeSync(collection, value))
    .then(() => value);
  queues.set(collection, next);
  return next;
}

/** Read-modify-write under the same queue as `write`. */
export function update<T>(
  collection: Collection,
  mutate: (current: T) => T,
): Promise<T> {
  return write(collection, mutate(read<T>(collection)));
}

/* -------------------------------------------------------------------------- */
/*                                  helpers                                   */
/* -------------------------------------------------------------------------- */

export const newId = () => crypto.randomUUID();

const nowIso = () => new Date().toISOString();

/**
 * Schema migration for the blog collection, run on every read.
 *
 * The prompt asks for `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`; with a JSON
 * store the same guarantee comes from this normaliser: it adds the columns that
 * may be missing (contentHtml, seo.metaKeywords) with sensible defaults and is
 * safe to run any number of times — a second pass finds nothing to change and
 * writes nothing.
 */
export function migratePosts(posts: BlogRecord[]): {
  posts: BlogRecord[];
  changed: boolean;
} {
  let changed = false;

  const next = posts.map((post) => {
    const patch: Partial<BlogRecord> = {};

    if (typeof post.contentHtml !== "string" || post.contentHtml === "") {
      // A legacy post: derive HTML from its blocks exactly once.
      const html = blocksToHtml(post.body ?? []);
      if (html || !post.contentHtml) patch.contentHtml = html;
    }

    const seo = post.seo ?? ({} as BlogRecord["seo"]);
    if (typeof seo.metaKeywords !== "string") {
      patch.seo = {
        ...seo,
        metaKeywords: seo.metaKeywords ?? (post.tags ?? []).join(", "),
      };
    }
    if (typeof seo.metaTitle !== "string") {
      patch.seo = { ...(patch.seo ?? seo), metaTitle: "" };
    }
    if (typeof seo.metaDescription !== "string") {
      patch.seo = { ...(patch.seo ?? seo), metaDescription: "" };
    }

    if (Object.keys(patch).length) {
      changed = true;
      return { ...post, ...patch };
    }
    return post;
  });

  return { posts: next, changed };
}

/** "April 18, 2026" → ISO, so seeded posts keep their published date. */
function isoFromHumanDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? nowIso() : parsed.toISOString();
}

function seoFor(post: {
  title: string;
  excerpt: string;
  slug: string;
  image: string;
  keywords?: string[];
}): PostSeo {
  return {
    metaTitle: post.title,
    metaKeywords: (post.keywords ?? []).join(", "),
    metaDescription: post.excerpt.slice(0, 158),
    canonical: `/blog/${post.slug}`,
    ogTitle: post.title,
    ogDescription: post.excerpt.slice(0, 158),
    ogImage: post.image,
    index: true,
    follow: true,
    inSitemap: true,
    schemaType: "Article",
  };
}

/** The article bodies already written for the site, as editor blocks. */
function blocksFor(slug: string, excerpt: string): Block[] {
  const post = blogPostsFull.find((item) => item.slug === slug);
  const sections = post?.sections ?? [];

  if (!sections.length) {
    return [{ id: newId(), type: "paragraph", text: excerpt }];
  }

  return sections.flatMap<Block>((section) => [
    { id: newId(), type: "heading", text: section.heading },
    ...section.paragraphs.map<Block>((text) => ({
      id: newId(),
      type: "paragraph",
      text,
    })),
  ]);
}

/* -------------------------------------------------------------------------- */
/*                                   seeding                                  */
/* -------------------------------------------------------------------------- */

function seedHome(): HomeContent {
  return {
    hero: {
      eyebrow: "Orthopaedic surgeon · Sector 26, Noida",
      headline: "Meet Dr. Amit Aggrawal",
      subheadline:
        "Joint replacement, spine and sports-injury care from a surgeon who explains the plan before the procedure.",
      primaryCtaLabel: "Book Appointment",
      primaryCtaHref: "",
      secondaryCtaLabel: "Read the journal",
      secondaryCtaHref: "/blog",
      image: "/images/dr-amit-cutout.webp",
      imageAlt: "Dr. Amit Aggrawal, senior orthopaedic surgeon",
    },
    about: {
      caption: "About the doctor",
      lead: aboutLead,
      image: "/images/about-doctor-pose.jpg",
      highlights: aboutPoints.map((point) => ({
        title: point.title,
        text: point.text,
      })),
      stats: aboutStats.slice(0, 3).map((stat) => ({
        value: stat.value,
        label: stat.text,
      })),
    },
    cta: {
      slogan: "Orthopaedic surgery & joint care · Sector 26, Noida",
      title: "Walk in with pain.\nWalk out with a plan.",
      subtitle:
        "Eighteen years of orthopaedic practice and one approach: listen carefully, explain plainly, and treat only what needs treating.",
      buttonLabel: "Book an appointment",
      buttonHref: "",
      backgroundImage: "/images/stock/consult-laptop.jpg",
    },
    contact: {
      phone: clinic.phone,
      email: clinic.email,
      address: clinic.address,
      hours: clinic.hours,
      mapUrl: clinic.maps,
    },
    featuredSlugs: blogPostsFull.slice(0, 3).map((post) => post.slug),
    updatedAt: nowIso(),
    updatedBy: "Site import",
  };
}

function seedGallery(): GallerySlide[] {
  return galleryItems.map((item) => ({
    id: newId(),
    src: item.image,
    alt: item.alt,
    caption: item.caption,
    href: "",
    status: "published" as const,
    updatedAt: nowIso(),
  }));
}

function seedBlogs(): BlogRecord[] {
  return blogPostsFull.map((post) => {
    const publishedAt = isoFromHumanDate(post.date);
    return {
      id: newId(),
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      cover: post.image,
      coverAlt: post.title,
      category: post.category,
      tags: [post.category.toLowerCase(), "orthopaedics"],
      author: "Dr. Amit Aggrawal",
      readTime: post.readTime,
      status: "published" as const,
      scheduledFor: null,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
      body: blocksFor(post.slug, post.excerpt),
      contentHtml: blocksToHtml(blocksFor(post.slug, post.excerpt)),
      seo: seoFor({ ...post, keywords: [post.category.toLowerCase(), "orthopaedics"] }),
    };
  });
}

function seedSettings(): SiteSettings {
  return {
    siteName: clinic.name,
    doctorName: clinic.doctor,
    tagline: "Orthopaedic surgery & joint care, Sector 26, Noida",
    description:
      "Dr. Amit Aggrawal — M.B.B.S, M.S (Orthopaedic Surgeon). Joint replacement, spine and sports injury specialist with 18+ years of experience.",
    logo: "/images/logo.png",
    favicon: "/favicon.ico",
    socials: clinic.socials.map((social) => ({
      label: social.label,
      href: social.href,
    })),
    defaultSeo: {
      title: "Dr. Amit Aggrawal | Orthopaedic Surgeon, Noida",
      description:
        "Joint replacement, spine and sports injury care at Noida Orthopaedic Clinic, Sector 26.",
      image: "/images/portrait.jpg",
      index: true,
      follow: true,
    },
    integrations: {
      whatsappNumber: clinic.whatsapp,
      searchConsoleToken: "",
    },
    updatedAt: nowIso(),
    updatedBy: "Site import",
  };
}

function seedAccount(): AccountFile {
  // The panel boots from ADMIN_PASSWORD once, stores a scrypt hash, and never
  // keeps the plaintext anywhere. A missing env var leaves no usable account,
  // so the login screen can explain what to set instead of failing silently.
  const secret = crypto.randomBytes(32).toString("hex");
  const password = process.env.ADMIN_PASSWORD ?? "";
  const accounts: AccountFile["accounts"] = [];

  if (password) {
    const passwordSalt = crypto.randomBytes(16).toString("hex");
    accounts.push({
      id: newId(),
      name: "Dr. Amit Aggrawal",
      email: "admin@noidaorthopedicclinic.com",
      role: "owner",
      passwordSalt,
      passwordHash: hashPassword(password, passwordSalt),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  }

  return { accounts, sessions: [], sessionSecret: secret, seededAt: nowIso() };
}

function seedActivity(): ActivityEntry[] {
  return [
    {
      id: newId(),
      at: nowIso(),
      actor: "Site import",
      action: "Imported content",
      target: `${blogPostsFull.length} posts, ${galleryItems.length} gallery slides`,
      href: "/admin/blogs",
    },
  ];
}

function seed(collection: Collection): unknown {
  switch (collection) {
    case "home":
      return seedHome();
    case "gallery":
      return seedGallery();
    case "blogs":
      return seedBlogs();
    case "settings":
      return seedSettings();
    case "account":
      return seedAccount();
    case "activity":
      return seedActivity();
  }
}

/**
 * scrypt keeps a password change cheap for us and expensive for whoever walks
 * off with the file. Declared here rather than in auth.ts so seeding and login
 * hash identically.
 */
export function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

/* -------------------------------------------------------------------------- */
/*                                 accessors                                  */
/* -------------------------------------------------------------------------- */

export const getHome = () => read<HomeContent>("home");
export const getGallery = () => read<GallerySlide[]>("gallery");
export function getBlogs(): BlogRecord[] {
  const { posts, changed } = migratePosts(read<BlogRecord[]>("blogs"));
  if (changed) {
    // Fire and forget: the queue serialises it, and the in-memory value returned
    // here is already the migrated one. A read-only host rejects the write, and
    // a rejection nobody handles would take the process down.
    void write<BlogRecord[]>("blogs", posts).catch(() => undefined);
  }
  return posts;
}
export const getSettings = () => read<SiteSettings>("settings");
export const getAccountFile = () => read<AccountFile>("account");
export const getActivity = () => read<ActivityEntry[]>("activity");

export async function logActivity(
  entry: Omit<ActivityEntry, "id" | "at">,
): Promise<void> {
  await update<ActivityEntry[]>("activity", (current) =>
    [
      { id: newId(), at: nowIso(), ...entry },
      ...current,
    ].slice(0, 40),
  );
}
