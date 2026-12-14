/**
 * Read-only view of the CMS for the public pages.
 *
 * The admin store is file-backed and server-only; this module turns its records
 * into the small shapes the public sections already take, and drops anything not
 * published. Pages import it, never `lib/admin/store` directly, so one place
 * decides what a visitor is allowed to see.
 */

import {
  getServices,
  getSettings,
  getTestimonials,
  getVideos,
} from "@/lib/admin/store";
import type { PageSeo, SiteSettings } from "@/lib/admin/types";

export type PublicService = {
  number: string;
  title: string;
  blurb: string;
  image: string;
  care: string[];
  review: {
    name: string;
    quote: string;
    href: string;
  } | null;
};

export type PublicTestimonial = {
  name: string;
  quote: string;
  date: string;
  href: string;
  featured: boolean;
};

export type PublicVideo = {
  id: string;
  title: string;
  tag: string;
  href: string;
  thumbnail: string;
};

export type PublicSite = {
  settings: SiteSettings;
  services: PublicService[];
  testimonials: PublicTestimonial[];
  videos: PublicVideo[];
};

export function getSiteSettings(): SiteSettings {
  return getSettings();
}

export function getPublicServices(): PublicService[] {
  return getServices()
    .filter((service) => service.status === "published")
    .map((service) => ({
      number: service.number,
      title: service.title,
      blurb: service.blurb,
      image: service.image,
      care: service.care,
      review:
        service.review?.name && service.review?.quote
          ? {
              name: service.review.name,
              quote: service.review.quote,
              href: service.review.href,
            }
          : null,
    }));
}

export function getPublicTestimonials(): PublicTestimonial[] {
  return getTestimonials()
    .filter((item) => item.status === "published")
    .map((item) => ({
      name: item.name,
      quote: item.quote,
      date: item.date,
      href: item.href,
      featured: item.featured,
    }));
}

export function getPublicVideos(): PublicVideo[] {
  return getVideos()
    .filter((video) => video.status === "published")
    .map((video) => ({
      id: video.youtubeId,
      title: video.title,
      tag: video.tag,
      href: video.href || `https://youtu.be/${video.youtubeId}`,
      thumbnail: video.thumbnail,
    }));
}

export function getPublicSite(): PublicSite {
  return {
    settings: getSiteSettings(),
    services: getPublicServices(),
    testimonials: getPublicTestimonials(),
    videos: getPublicVideos(),
  };
}

export function pageSeoFor(page: "home" | "blog"): PageSeo {
  return getSiteSettings().pageSeo[page];
}

/** "one, two, three" → ["one", "two", "three"], blank entries dropped. */
export function keywordsOf(seo: PageSeo): string[] {
  return seo.keywords
    .split(",")
    .map((word) => word.trim())
    .filter(Boolean);
}
