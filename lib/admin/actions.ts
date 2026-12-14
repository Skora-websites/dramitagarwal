"use server";

/**
 * Every mutation the admin panel can make. Each one re-checks the session on
 * the server — Server Actions are reachable by direct POST, so the UI hiding a
 * button proves nothing.
 */

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  SESSION_COOKIE,
  changePassword,
  clearFailures,
  endOtherSessions,
  endSession,
  getSession,
  isRateLimited,
  passwordIssues,
  rateLimitKey,
  recordFailure,
  requestIp,
  requireSession,
  signIn,
  startSession,
  updateProfile,
} from "@/lib/admin/auth";
import {
  getBlogs,
  getGallery,
  getHome,
  getServices,
  getSettings,
  getTestimonials,
  getVideos,
  logActivity,
  newId,
  update,
} from "@/lib/admin/store";
import {
  cleanEmail,
  cleanHref,
  cleanImagePath,
  cleanSingleLine,
  cleanText,
  cleanUrl,
  isValidSlug,
  isoOrNull,
  MAX,
  parseBoolean,
  parseStatus,
  parseTags,
  slugify,
  uniqueSlug,
} from "@/lib/admin/validate";
import type {
  BlogRecord,
  Block,
  ContentStatus,
  GallerySlide,
  HomeContent,
  PageSeo,
  ServiceRecord,
  SiteSettings,
  TestimonialRecord,
  VideoRecord,
} from "@/lib/admin/types";
import { saveFeaturedSlugs } from "@/lib/home-articles";
import { sanitizeBlogHtml } from "@/lib/admin/sanitize";
import { describeDeclaredType, sniffImageType } from "@/lib/security/image-type";
import { fetchPublicBinary, UnsafeUrlError } from "@/lib/security/safe-fetch";

export type ActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  /** Used by the image picker / editor to send back a fresh value. */
  value?: string;
  /** Returned by save actions so a client can show the stored id. */
  id?: string;
};

function fail(message: string, fieldErrors?: Record<string, string>): ActionState {
  return { ok: false, message, fieldErrors };
}

function done(message: string, extra: Partial<ActionState> = {}): ActionState {
  return { ok: true, message, ...extra };
}

const asString = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};

/* -------------------------------------------------------------------------- */
/*                                    auth                                    */
/* -------------------------------------------------------------------------- */

export async function loginAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const email = cleanSingleLine(asString(data, "email"), 160);
  const password = asString(data, "password");
  // Only an in-panel destination is allowed; anything else (another host, a
  // protocol-relative URL, a traversal attempt) falls back to the dashboard.
  const requested = cleanUrl(asString(data, "next"));
  const next =
    /^\/admin(\/|$)/.test(requested) && !requested.includes("..")
      ? requested
      : "/admin";
  const key = rateLimitKey(await requestIp());

  if (isRateLimited(key)) {
    return fail("Too many attempts. Try again in a few minutes.");
  }

  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address, such as name@example.com.";
  }
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length) {
    return fail(
      Object.keys(fieldErrors).length === 1
        ? Object.values(fieldErrors)[0]
        : "Enter your email address and password.",
      fieldErrors,
    );
  }

  const result = await signIn(email, password);
  if (!result.ok) {
    const left = recordFailure(key);
    return fail(
      `${result.error}${left <= 2 ? ` ${left} attempt${left === 1 ? "" : "s"} left.` : ""}`,
    );
  }

  clearFailures(key);
  const cookieValue = await startSession(result.account.id);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 86_400,
  });

  await logActivity({
    actor: result.account.name,
    action: "Signed in",
    target: result.account.email,
    href: "/admin/account",
  });

  redirect(next);
}

export async function logoutAction(): Promise<void> {
  const current = await getSession();
  if (current) {
    await endSession(current.session.id);
    await logActivity({
      actor: current.account.name,
      action: "Signed out",
      target: current.account.email,
      href: "/admin/login",
    });
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

export async function updateProfileAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const name = cleanSingleLine(asString(data, "name"), 80);
  const email = cleanEmail(asString(data, "email"));

  if (!name) return fail("Name is required.", { name: "Enter a name." });
  if (!email) return fail("Enter a valid email address.", { email: "Invalid email." });

  await updateProfile(account.id, name, email);
  await logActivity({
    actor: name,
    action: "Updated profile",
    target: email,
    href: "/admin/account",
  });
  revalidatePath("/admin/account");
  return done("Profile saved.");
}

export async function changePasswordAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account, session } = await requireSession();
  const current = asString(data, "currentPassword");
  const next = asString(data, "newPassword");
  const confirm = asString(data, "confirmPassword");

  if (next !== confirm) {
    return fail("The new passwords do not match.", {
      confirmPassword: "Passwords do not match.",
    });
  }

  const result = await changePassword(account.id, current, next);
  if (!result.ok) return fail(result.error);

  // Every other session is signed out; this one stays.
  await endOtherSessions(account.id, session.id);
  await logActivity({
    actor: account.name,
    action: "Changed password",
    target: "Other sessions signed out",
    href: "/admin/account",
  });
  revalidatePath("/admin/account");
  return done("Password changed. Other sessions were signed out.");
}

export async function revokeSessionAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account, session } = await requireSession();
  const id = cleanSingleLine(asString(data, "sessionId"), 64);
  if (!id || id === session.id) {
    return fail("That session cannot be revoked from here.");
  }

  await endSession(id);
  await logActivity({
    actor: account.name,
    action: "Revoked session",
    target: id.slice(0, 8),
    href: "/admin/account",
  });
  revalidatePath("/admin/account");
  return done("Session revoked.");
}

export async function revokeOtherSessionsAction(): Promise<void> {
  const { account, session } = await requireSession();
  await endOtherSessions(account.id, session.id);
  await logActivity({
    actor: account.name,
    action: "Signed out other sessions",
    target: "All other devices",
    href: "/admin/account",
  });
  revalidatePath("/admin/account");
}

/* -------------------------------------------------------------------------- */
/*                               home content                                 */
/* -------------------------------------------------------------------------- */

export async function saveHomeAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const current = getHome();

  const featured = data
    .getAll("featured")
    .filter((value): value is string => typeof value === "string")
    .slice(0, 3);

  const next: HomeContent = {
    hero: {
      eyebrow: cleanSingleLine(asString(data, "hero-eyebrow"), 80),
      headline: cleanSingleLine(asString(data, "hero-headline"), 100),
      subheadline: cleanText(asString(data, "hero-subheadline"), 260),
      primaryCtaLabel: cleanSingleLine(asString(data, "hero-cta-label"), 40),
      primaryCtaHref: cleanUrl(asString(data, "hero-cta-href")),
      secondaryCtaLabel: cleanSingleLine(asString(data, "hero-cta2-label"), 40),
      secondaryCtaHref: cleanUrl(asString(data, "hero-cta2-href")),
      image: cleanImagePath(asString(data, "hero-image")),
      imageAlt: cleanSingleLine(asString(data, "hero-image-alt"), MAX.alt),
    },
    contact: {
      phone: cleanSingleLine(asString(data, "contact-phone"), 40),
      email: cleanEmail(asString(data, "contact-email")),
      address: cleanSingleLine(asString(data, "contact-address"), 160),
      hours: cleanSingleLine(asString(data, "contact-hours"), 120),
      mapUrl: cleanUrl(asString(data, "contact-map")),
    },
    featuredSlugs: featured,
    updatedAt: new Date().toISOString(),
    updatedBy: account.name,
  };

  const errors: Record<string, string> = {};
  if (!next.hero.headline) errors["hero-headline"] = "A headline is required.";
  if (next.hero.primaryCtaHref === "" && asString(data, "hero-cta-href")) {
    errors["hero-cta-href"] = "Use a full http(s) URL or a site path starting with /.";
  }
  if (!next.hero.image) errors["hero-image"] = "Choose a hero image.";
  if (Object.keys(errors).length) {
    return fail("Some fields need attention.", errors);
  }

  await update<HomeContent>("home", () => next);
  // Keep the public home page's featured selection in step with the panel.
  saveFeaturedSlugs(next.featuredSlugs);
  await logActivity({
    actor: account.name,
    action: "Updated home page",
    target: "Home content",
    href: "/admin/home",
  });
  revalidatePath("/admin/home");
  revalidatePath("/");
  return done("Home page content saved.");
}

/* -------------------------------------------------------------------------- */
/*                                  gallery                                   */
/* -------------------------------------------------------------------------- */

export async function saveSlideAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const src = cleanImagePath(asString(data, "src"));
  const alt = cleanSingleLine(asString(data, "alt"), MAX.alt);
  const caption = cleanSingleLine(asString(data, "caption"), MAX.caption);
  const href = cleanUrl(asString(data, "href"));
  const status = parseStatus(asString(data, "status"));

  const errors: Record<string, string> = {};
  if (!src) errors.src = "Choose an image.";
  if (!alt) errors.alt = "Alt text keeps the gallery usable with a screen reader.";
  if (!caption) errors.caption = "A caption is required.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const slides = getGallery();
  if (id) {
    if (!slides.some((slide) => slide.id === id)) return fail("That slide no longer exists.");
    await update<GallerySlide[]>("gallery", (current) =>
      current.map((slide) =>
        slide.id === id
          ? { ...slide, src, alt, caption, href, status, updatedAt: new Date().toISOString() }
          : slide,
      ),
    );
    await logActivity({
      actor: account.name,
      action: "Updated gallery slide",
      target: caption,
      href: "/admin/gallery",
    });
  } else {
    await update<GallerySlide[]>("gallery", (current) => [
      ...current,
      {
        id: newId(),
        src,
        alt,
        caption,
        href,
        status,
        updatedAt: new Date().toISOString(),
      },
    ]);
    await logActivity({
      actor: account.name,
      action: "Added gallery slide",
      target: caption,
      href: "/admin/gallery",
    });
  }

  revalidatePath("/admin/gallery");
  return done(id ? "Slide updated." : "Slide added.");
}

export async function deleteSlideAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const slides = getGallery();
  const slide = slides.find((item) => item.id === id);
  if (!slide) return fail("That slide no longer exists.");
  if (slides.length <= 1) return fail("The gallery needs at least one slide.");

  await update<GallerySlide[]>("gallery", (current) =>
    current.filter((item) => item.id !== id),
  );
  await logActivity({
    actor: account.name,
    action: "Deleted gallery slide",
    target: slide.caption,
    href: "/admin/gallery",
  });
  revalidatePath("/admin/gallery");
  return done(`“${slide.caption}” deleted.`);
}

export async function moveSlideAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const direction = asString(data, "direction") === "up" ? -1 : 1;

  await update<GallerySlide[]>("gallery", (current) => {
    const index = current.findIndex((slide) => slide.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= current.length) return current;
    const next = [...current];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });

  revalidatePath("/admin/gallery");
  return done(direction < 0 ? "Moved up." : "Moved down.");
}

export async function reorderGalleryAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const order = data
    .getAll("order")
    .filter((value): value is string => typeof value === "string");

  const slides = getGallery();
  const byId = new Map(slides.map((slide) => [slide.id, slide]));
  const sorted = order
    .map((id) => byId.get(id))
    .filter((slide): slide is GallerySlide => Boolean(slide));
  const missing = slides.filter((slide) => !order.includes(slide.id));

  await update<GallerySlide[]>("gallery", () => [...sorted, ...missing]);
  await logActivity({
    actor: account.name,
    action: "Reordered gallery",
    target: `${sorted.length} slides`,
    href: "/admin/gallery",
  });
  revalidatePath("/admin/gallery");
  return done("Gallery order saved.");
}

/* -------------------------------------------------------------------------- */
/*                                   blogs                                    */
/* -------------------------------------------------------------------------- */

function parseBlocks(raw: string): Block[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap<Block>((block) => {
    if (!block || typeof block !== "object") return [];
    const item = block as Record<string, unknown>;
    const id = typeof item.id === "string" && item.id ? item.id : newId();
    const type = item.type;

    if (type === "heading") {
      const text = cleanSingleLine(item.text, 160);
      return text ? [{ id, type: "heading", text }] : [];
    }
    if (type === "paragraph") {
      const text = cleanText(item.text, MAX.paragraph);
      return text ? [{ id, type: "paragraph", text }] : [];
    }
    if (type === "quote") {
      const text = cleanText(item.text, 800);
      return text ? [{ id, type: "quote", text }] : [];
    }
    if (type === "list") {
      const items = Array.isArray(item.items)
        ? item.items
            .map((entry) => cleanSingleLine(entry, 240))
            .filter(Boolean)
            .slice(0, 20)
        : [];
      return items.length ? [{ id, type: "list", items }] : [];
    }
    if (type === "image") {
      const src = cleanImagePath(item.src);
      if (!src) return [];
      return [
        {
          id,
          type: "image",
          src,
          alt: cleanSingleLine(item.alt, MAX.alt),
          caption: cleanSingleLine(item.caption, MAX.caption),
        },
      ];
    }
    if (type === "divider") return [{ id, type: "divider" }];
    return [];
  });
}

function applyStatus(
  post: BlogRecord,
  status: ContentStatus,
  scheduledFor: string | null,
): BlogRecord {
  const now = new Date().toISOString();
  if (status === "published") {
    return { ...post, status, scheduledFor: null, publishedAt: post.publishedAt ?? now };
  }
  if (status === "scheduled") {
    return {
      ...post,
      status,
      scheduledFor: scheduledFor ?? post.scheduledFor,
      publishedAt: post.publishedAt,
    };
  }
  return { ...post, status, scheduledFor: null };
}

export async function createPostAction(
  _prev: ActionState,
  _data: FormData,
): Promise<ActionState & { post?: BlogRecord }> {
  const { account } = await requireSession();
  const posts = getBlogs();
  const now = new Date().toISOString();
  const id = newId();

  const blank: BlogRecord = {
    id,
    title: "Untitled article",
    slug: uniqueSlug("untitled-article", posts),
    excerpt: "",
    cover: "",
    coverAlt: "",
    category: "Joint Replacement",
    tags: [],
    author: account.name,
    readTime: "4 min read",
    status: "draft",
    scheduledFor: null,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
    body: [],
    contentHtml: "",
    seo: {
      metaTitle: "",
      metaKeywords: "",
      metaDescription: "",
      canonical: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
      index: true,
      follow: true,
      inSitemap: true,
      schemaType: "Article",
    },
  };

  await update<BlogRecord[]>("blogs", (current) => [blank, ...current]);
  await logActivity({
    actor: account.name,
    action: "Created draft",
    target: blank.title,
    href: `/admin/blogs?edit=${id}`,
  });
  revalidatePath("/admin/blogs");
  // The record comes back so the editor can open over the list without a jump
  // to another page.
  return { ok: true, message: "Draft created.", id, post: blank };
}

export async function savePostAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const posts = getBlogs();
  const existing = posts.find((post) => post.id === id);
  if (!existing) return fail("That post no longer exists.");

  const title = cleanSingleLine(asString(data, "title"), MAX.title);
  const desiredSlug = cleanSingleLine(asString(data, "slug"), MAX.slug);
  const excerpt = cleanText(asString(data, "excerpt"), MAX.excerpt);
  const status = parseStatus(asString(data, "status"));
  const scheduledFor = isoOrNull(asString(data, "scheduledFor"));

  const errors: Record<string, string> = {};
  if (!title) errors.title = "A title is required.";
  if (desiredSlug && !isValidSlug(slugify(desiredSlug))) {
    errors.slug = "Use lowercase letters, numbers and hyphens.";
  }
  if (status === "scheduled" && !scheduledFor) {
    errors.scheduledFor = "Pick the date and time to publish.";
  }

  // A typed slug is taken as typed: if it clashes the editor is told what is free
  // rather than quietly ending up at a different URL than the preview showed.
  let slug = desiredSlug ? slugify(desiredSlug) : uniqueSlug(title, posts, id);
  if (
    desiredSlug &&
    posts.some((post) => post.slug === slug && post.id !== id)
  ) {
    errors.slug = `That slug is already in use — “${uniqueSlug(slug, posts, id)}” is free.`;
  }

  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const next: BlogRecord = applyStatus(
    {
      ...existing,
      title,
      slug,
      excerpt,
      cover: cleanImagePath(asString(data, "cover")),
      coverAlt: cleanSingleLine(asString(data, "cover-alt"), MAX.alt),
      category: cleanSingleLine(asString(data, "category"), 60) || existing.category,
      tags: parseTags(asString(data, "tags")),
      author: cleanSingleLine(asString(data, "author"), 80) || existing.author,
      readTime: cleanSingleLine(asString(data, "readTime"), 24) || existing.readTime,
      // Rich HTML goes through the allowlist before it is stored; the public
      // pages sanitise again on the way out.
      contentHtml: sanitizeBlogHtml(asString(data, "contentHtml")),
      body: asString(data, "body") ? parseBlocks(asString(data, "body")) : existing.body,
      seo: {
        metaTitle: cleanSingleLine(asString(data, "metaTitle"), 255),
        metaKeywords: cleanSingleLine(asString(data, "metaKeywords"), 500),
        metaDescription: cleanText(asString(data, "metaDescription"), 500),
        canonical: cleanHref(asString(data, "canonical")),
        ogTitle: cleanSingleLine(asString(data, "ogTitle"), MAX.metaTitle),
        ogDescription: cleanText(asString(data, "ogDescription"), MAX.metaDescription),
        ogImage: cleanImagePath(asString(data, "ogImage")),
        index: parseBoolean(asString(data, "index"), true),
        follow: parseBoolean(asString(data, "follow"), true),
        inSitemap: parseBoolean(asString(data, "inSitemap"), true),
        schemaType:
          asString(data, "schemaType") === "MedicalWebPage"
            ? "MedicalWebPage"
            : asString(data, "schemaType") === "BlogPosting"
              ? "BlogPosting"
              : "Article",
      },
      updatedAt: new Date().toISOString(),
    },
    status,
    scheduledFor,
  );

  await update<BlogRecord[]>("blogs", (current) =>
    current.map((post) => (post.id === id ? next : post)),
  );
  await logActivity({
    actor: account.name,
    action: status === "published" ? "Published post" : "Saved post",
    target: title,
    href: `/admin/blogs/${id}`,
  });
  revalidatePath("/admin/blogs");
  revalidatePath(`/admin/blogs/${id}`);
  return done(
    status === "published"
      ? "Post saved and published."
      : status === "scheduled"
        ? "Post saved and scheduled."
        : "Draft saved.",
    { id: slug },
  );
}

export async function setPostStatusAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const status = parseStatus(asString(data, "status"));

  const posts = getBlogs();
  const post = posts.find((item) => item.id === id);
  if (!post) return fail("That post no longer exists.");

  const next = applyStatus(post, status, post.scheduledFor);
  await update<BlogRecord[]>("blogs", (current) =>
    current.map((item) => (item.id === id ? { ...next, updatedAt: new Date().toISOString() } : item)),
  );
  await logActivity({
    actor: account.name,
    action:
      status === "published"
        ? "Published post"
        : status === "scheduled"
          ? "Scheduled post"
          : "Unpublished post",
    target: post.title,
    href: `/admin/blogs/${id}`,
  });
  revalidatePath("/admin/blogs");
  revalidatePath(`/admin/blogs/${id}`);
  return done(
    status === "published"
      ? "Post published."
      : status === "scheduled"
        ? "Post scheduled."
        : "Post moved back to draft — it is no longer public.",
  );
}

export async function duplicatePostAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const posts = getBlogs();
  const source = posts.find((item) => item.id === id);
  if (!source) return fail("That post no longer exists.");

  const copy: BlogRecord = {
    ...source,
    id: newId(),
    title: `${source.title} (copy)`,
    slug: uniqueSlug(`${source.slug}-copy`, posts),
    status: "draft",
    scheduledFor: null,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    seo: { ...source.seo, canonical: "" },
  };

  await update<BlogRecord[]>("blogs", (current) => [copy, ...current]);
  await logActivity({
    actor: account.name,
    action: "Duplicated post",
    target: source.title,
    href: `/admin/blogs/${copy.id}`,
  });
  revalidatePath("/admin/blogs");
  return done("Draft copy created.");
}

export async function deletePostAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const posts = getBlogs();
  const post = posts.find((item) => item.id === id);
  if (!post) return fail("That post no longer exists.");

  await update<BlogRecord[]>("blogs", (current) =>
    current.filter((item) => item.id !== id),
  );
  await logActivity({
    actor: account.name,
    action: "Deleted post",
    target: post.title,
    href: "/admin/blogs",
  });
  revalidatePath("/admin/blogs");
  return done(`“${post.title}” deleted.`);
}

/* -------------------------------------------------------------------------- */
/*                                  settings                                  */
/* -------------------------------------------------------------------------- */

export async function saveSettingsAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const current = getSettings();

  const socials = current.socials.map((social, index) => ({
    label: cleanSingleLine(asString(data, `social-label-${index}`), 40),
    href: cleanUrl(asString(data, `social-href-${index}`)),
  }));

  const pageSeo = {
    home: pageSeoFrom(data, "home-seo", current.pageSeo.home),
    blog: pageSeoFrom(data, "blog-seo", current.pageSeo.blog),
  };

  const next: SiteSettings = {
    siteName: cleanSingleLine(asString(data, "siteName"), 80) || current.siteName,
    doctorName: cleanSingleLine(asString(data, "doctorName"), 80),
    tagline: cleanSingleLine(asString(data, "tagline"), 140),
    description: cleanText(asString(data, "description"), 320),
    logo: cleanImagePath(asString(data, "logo")),
    favicon: cleanImagePath(asString(data, "favicon")),
    socials,
    defaultSeo: {
      title: cleanSingleLine(asString(data, "seo-title"), MAX.metaTitle),
      description: cleanText(asString(data, "seo-description"), MAX.metaDescription),
      image: cleanImagePath(asString(data, "seo-image")),
      index: parseBoolean(asString(data, "seo-index"), true),
      follow: parseBoolean(asString(data, "seo-follow"), true),
    },
    contact: {
      phone: cleanSingleLine(asString(data, "contact-phone"), 40),
      email: cleanEmail(asString(data, "contact-email")),
      address: cleanSingleLine(asString(data, "contact-address"), 160),
      hours: cleanSingleLine(asString(data, "contact-hours"), 120),
      mapUrl: cleanUrl(asString(data, "contact-map")),
    },
    pageSeo,
    integrations: {
      whatsappNumber: cleanSingleLine(asString(data, "whatsapp"), 20).replace(/[^0-9]/g, ""),
      searchConsoleToken: cleanSingleLine(asString(data, "gsc-token"), 120),
    },
    updatedAt: new Date().toISOString(),
    updatedBy: account.name,
  };

  if (!next.defaultSeo.title) {
    return fail("A default SEO title is required.", {
      "seo-title": "Search engines fall back to this when a page has none.",
    });
  }
  if (!next.contact.phone) {
    return fail("A clinic phone number is required.", {
      "contact-phone": "The footer and the booking link use this number.",
    });
  }
  if (!pageSeo.home.title || !pageSeo.blog.title) {
    return fail("Both page titles are required.", {
      [`${pageSeo.home.title ? "blog" : "home"}-seo-title`]:
        "This is the browser tab and search-result title for the page.",
    });
  }

  await update<SiteSettings>("settings", () => next);
  await logActivity({
    actor: account.name,
    action: "Updated site settings",
    target: next.siteName,
    href: "/admin/settings",
  });
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/blog");
  return done("Settings saved.");
}

/** One page's SEO block, read from a prefixed group of fields. */
function pageSeoFrom(data: FormData, prefix: string, fallback: PageSeo): PageSeo {
  return {
    title: cleanSingleLine(asString(data, `${prefix}-title`), MAX.metaTitle),
    description: cleanText(asString(data, `${prefix}-description`), MAX.metaDescription),
    keywords: cleanSingleLine(asString(data, `${prefix}-keywords`), 500),
    canonical:
      cleanHref(asString(data, `${prefix}-canonical`)) || fallback.canonical,
    ogImage: cleanImagePath(asString(data, `${prefix}-image`)) || fallback.ogImage,
    index: parseBoolean(asString(data, `${prefix}-index`), true),
    follow: parseBoolean(asString(data, `${prefix}-follow`), true),
  };
}

const parseList = (value: string, max: number) =>
  value
    .split(/[\n,]/)
    .map((item) => cleanSingleLine(item, 90))
    .filter(Boolean)
    .slice(0, max);

/* -------------------------------------------------------------------------- */
/*                                  services                                  */
/* -------------------------------------------------------------------------- */

export async function saveServiceAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const title = cleanSingleLine(asString(data, "title"), MAX.title);
  const blurb = cleanText(asString(data, "blurb"), 400);
  const image = cleanImagePath(asString(data, "image"));
  const care = parseList(asString(data, "care"), 8);
  const reviewName = cleanSingleLine(asString(data, "review-name"), 80);
  const reviewQuote = cleanText(asString(data, "review-quote"), 600);
  const reviewHref = cleanUrl(asString(data, "review-href"));
  const status = parseStatus(asString(data, "status"));

  const errors: Record<string, string> = {};
  if (!title) errors.title = "A service title is required.";
  if (!blurb) errors.blurb = "One or two sentences describe the service.";
  if (!image) errors.image = "Choose an image for the card.";
  if (!care.length) errors.care = "Add at least one item of care.";
  if (reviewName && !reviewQuote) {
    errors["review-quote"] = "Paste what the patient wrote.";
  }
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const services = getServices();
  const nextReview = {
    name: reviewName,
    quote: reviewQuote,
    date: cleanSingleLine(asString(data, "review-date"), 40),
    href: reviewHref,
  };

  if (id) {
    if (!services.some((service) => service.id === id)) {
      return fail("That service no longer exists.");
    }
    await update<ServiceRecord[]>("services", (current) =>
      current.map((service) =>
        service.id === id
          ? {
              ...service,
              title,
              blurb,
              image,
              care,
              review: nextReview,
              status,
              updatedAt: new Date().toISOString(),
            }
          : service,
      ),
    );
  } else {
    await update<ServiceRecord[]>("services", (current) => [
      ...current,
      {
        id: newId(),
        number: String(current.length + 1).padStart(2, "0"),
        title,
        blurb,
        image,
        care,
        review: nextReview,
        status,
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  await logActivity({
    actor: account.name,
    action: id ? "Updated service" : "Added service",
    target: title,
    href: "/admin/services",
  });
  revalidatePath("/admin/services");
  revalidatePath("/");
  return done(id ? "Service updated." : "Service added.");
}

export async function deleteServiceAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const services = getServices();
  const service = services.find((item) => item.id === id);
  if (!service) return fail("That service no longer exists.");

  await update<ServiceRecord[]>("services", (current) =>
    current.filter((item) => item.id !== id),
  );
  await logActivity({
    actor: account.name,
    action: "Deleted service",
    target: service.title,
    href: "/admin/services",
  });
  revalidatePath("/admin/services");
  revalidatePath("/");
  return done(`“${service.title}” deleted.`);
}

/* -------------------------------------------------------------------------- */
/*                                testimonials                                */
/* -------------------------------------------------------------------------- */

export async function saveTestimonialAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const name = cleanSingleLine(asString(data, "name"), 80);
  const quote = cleanText(asString(data, "quote"), 1200);
  const date = cleanSingleLine(asString(data, "date"), 40);
  const href = cleanUrl(asString(data, "href"));
  const featured = parseBoolean(asString(data, "featured"), false);
  const status = parseStatus(asString(data, "status"));

  const errors: Record<string, string> = {};
  if (!name) errors.name = "The patient's name is required.";
  if (!quote) errors.quote = "Paste the review text.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const testimonials = getTestimonials();
  const exists = testimonials.some((item) => item.id === id);
  if (id && !exists) return fail("That testimonial no longer exists.");

  const record: TestimonialRecord = {
    id: id || newId(),
    name,
    quote,
    date,
    href,
    featured,
    status,
    updatedAt: new Date().toISOString(),
  };

  await update<TestimonialRecord[]>("testimonials", (current) => {
    const next = exists
      ? current.map((item) => (item.id === id ? record : item))
      : [...current, record];
    // Exactly one lead review, so the section never has to guess.
    return featured
      ? next.map((item) =>
          item.id === record.id ? item : { ...item, featured: false },
        )
      : next;
  });

  await logActivity({
    actor: account.name,
    action: exists ? "Updated testimonial" : "Added testimonial",
    target: name,
    href: "/admin/testimonials",
  });
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return done(exists ? "Testimonial updated." : "Testimonial added.");
}

export async function deleteTestimonialAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const testimonials = getTestimonials();
  const item = testimonials.find((row) => row.id === id);
  if (!item) return fail("That testimonial no longer exists.");

  await update<TestimonialRecord[]>("testimonials", (current) =>
    current.filter((row) => row.id !== id),
  );
  await logActivity({
    actor: account.name,
    action: "Deleted testimonial",
    target: item.name,
    href: "/admin/testimonials",
  });
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return done(`“${item.name}” deleted.`);
}

/* -------------------------------------------------------------------------- */
/*                                   videos                                   */
/* -------------------------------------------------------------------------- */

export async function saveVideoAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const youtubeId = cleanSingleLine(asString(data, "youtubeId"), 40);
  const title = cleanSingleLine(asString(data, "title"), MAX.title);
  const tag = cleanSingleLine(asString(data, "tag"), 40);
  const thumbnail = cleanImagePath(asString(data, "thumbnail"));
  const status = parseStatus(asString(data, "status"));

  const errors: Record<string, string> = {};
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(youtubeId)) {
    errors.youtubeId = "Paste the 11-character id from the YouTube link.";
  }
  if (!title) errors.title = "A title is required.";
  if (!tag) errors.tag = "A short tag, such as ACL Surgery.";
  if (!thumbnail) errors.thumbnail = "Choose a poster image.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const videos = getVideos();
  const exists = videos.some((video) => video.id === id);
  if (id && !exists) return fail("That video no longer exists.");

  const record: VideoRecord = {
    id: id || newId(),
    youtubeId,
    title,
    tag,
    href: `https://youtu.be/${youtubeId}`,
    thumbnail,
    status,
    updatedAt: new Date().toISOString(),
  };

  await update<VideoRecord[]>("videos", (current) =>
    exists
      ? current.map((video) => (video.id === id ? record : video))
      : [...current, record],
  );

  await logActivity({
    actor: account.name,
    action: exists ? "Updated video" : "Added video",
    target: title,
    href: "/admin/videos",
  });
  revalidatePath("/admin/videos");
  revalidatePath("/");
  return done(exists ? "Video updated." : "Video added.");
}

export async function deleteVideoAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const id = cleanSingleLine(asString(data, "id"), 64);
  const videos = getVideos();
  const video = videos.find((item) => item.id === id);
  if (!video) return fail("That video no longer exists.");
  if (videos.length <= 1) return fail("Keep at least one video in the library.");

  await update<VideoRecord[]>("videos", (current) =>
    current.filter((item) => item.id !== id),
  );
  await logActivity({
    actor: account.name,
    action: "Deleted video",
    target: video.title,
    href: "/admin/videos",
  });
  revalidatePath("/admin/videos");
  revalidatePath("/");
  return done(`“${video.title}” deleted.`);
}

/* -------------------------------------------------------------------------- */
/*                                   uploads                                  */
/* -------------------------------------------------------------------------- */

const UPLOAD_DIR = path.join(process.cwd(), "public", "admin-uploads");
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export async function uploadImageAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const file = data.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return fail("Choose a file to upload.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return fail("Images must be under 5 MB.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  // The browser sends the type it likes; the bytes decide what is stored.
  const kind = sniffImageType(bytes);
  if (!kind) {
    return fail(
      `That file is not a JPEG, PNG, WebP or AVIF image (it says ${describeDeclaredType(file.type)}).`,
    );
  }

  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${kind.extension}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  // "wx" refuses to overwrite an existing file, even on a name collision.
  await fs.writeFile(path.join(UPLOAD_DIR, name), bytes, { flag: "wx" });

  const src = `/admin-uploads/${name}`;
  await logActivity({
    actor: account.name,
    action: "Uploaded image",
    target: src,
    href: "/admin/gallery",
  });
  return done("Image uploaded.", { value: src });
}

/**
 * Re-host a remote image that arrived inside pasted HTML.
 *
 * Pasted drafts from Word / Google Docs point at remote pictures; those links rot
 * and leak the reader's IP to whoever hosts them. This fetches the bytes once and
 * stores them beside our own uploads.
 *
 * The fetch goes through `lib/security/safe-fetch.ts`, which rejects private and
 * link-local addresses on every hop, caps the body while it streams, and only
 * accepts the four image formats the site serves. See docs/security/audit.md.
 */
export async function rehostImageAction(
  _prev: ActionState,
  data: FormData,
): Promise<ActionState> {
  const { account } = await requireSession();
  const url = cleanUrl(asString(data, "url"));

  if (!url || !/^https?:/i.test(url)) {
    return fail("Only http(s) image URLs can be imported.");
  }

  let fetched;
  try {
    fetched = await fetchPublicBinary(url, MAX_UPLOAD_BYTES);
  } catch (error) {
    return fail(
      error instanceof UnsafeUrlError ? error.message : "Could not reach that image.",
    );
  }

  const kind = sniffImageType(fetched.bytes);
  if (!kind) {
    return fail("That URL did not return a supported image.");
  }

  const name = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${kind.extension}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), fetched.bytes, { flag: "wx" });

  const src = `/admin-uploads/${name}`;
  await logActivity({
    actor: account.name,
    action: "Imported pasted image",
    target: src,
    href: "/admin/blogs",
  });
  return done("Image imported.", { value: src });
}
