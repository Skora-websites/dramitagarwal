/** Shapes shared by the admin panel, its store and its server actions. */

export type ContentStatus = "draft" | "published" | "scheduled";

/* -------------------------------------------------------------------------- */
/*                                    blog                                    */
/* -------------------------------------------------------------------------- */

export type Block =
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "paragraph"; text: string }
  | { id: string; type: "list"; items: string[] }
  | { id: string; type: "quote"; text: string }
  | { id: string; type: "image"; src: string; alt: string; caption: string }
  | { id: string; type: "divider" };

export type BlockType = Block["type"];

export interface PostSeo {
  metaTitle: string;
  /** Comma-separated. Rendered only when non-empty. */
  metaKeywords: string;
  metaDescription: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  index: boolean;
  follow: boolean;
  inSitemap: boolean;
  schemaType: "Article" | "MedicalWebPage" | "BlogPosting";
}

export interface BlogRecord {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  category: string;
  tags: string[];
  author: string;
  readTime: string;
  status: ContentStatus;
  scheduledFor: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Rich HTML, always sanitised on the way in and out. */
  contentHtml: string;
  /** Legacy block model, kept so older posts still convert cleanly. */
  body: Block[];
  seo: PostSeo;
}

/* -------------------------------------------------------------------------- */
/*                                home content                                */
/* -------------------------------------------------------------------------- */

export interface HomeHero {
  eyebrow: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  image: string;
  imageAlt: string;
}

export interface HomeContact {
  phone: string;
  email: string;
  address: string;
  hours: string;
  mapUrl: string;
}

export interface HomeContent {
  hero: HomeHero;
  contact: HomeContact;
  /** Blog slugs shown in the home journal block, in order. Max 3. */
  featuredSlugs: string[];
  updatedAt: string;
  updatedBy: string;
}

/* -------------------------------------------------------------------------- */
/*                                   gallery                                  */
/* -------------------------------------------------------------------------- */

export interface GallerySlide {
  id: string;
  src: string;
  alt: string;
  caption: string;
  href: string;
  status: ContentStatus;
  updatedAt: string;
}

/* -------------------------------------------------------------------------- */
/*                        services, testimonials, videos                      */
/* -------------------------------------------------------------------------- */

export interface ServiceReviewCopy {
  name: string;
  quote: string;
  date: string;
  href: string;
}

export interface ServiceRecord {
  id: string;
  /** Two-digit index shown on the card: "01". */
  number: string;
  title: string;
  blurb: string;
  image: string;
  /** The "Care included" chips. */
  care: string[];
  /** A real Google review pinned to this service, shown on its photo. */
  review: ServiceReviewCopy;
  status: ContentStatus;
  updatedAt: string;
}

export interface TestimonialRecord {
  id: string;
  name: string;
  quote: string;
  /** Google's own timestamp: "2 weeks ago". */
  date: string;
  href: string;
  /** The one review the section leads with. */
  featured: boolean;
  status: ContentStatus;
  updatedAt: string;
}

export interface VideoRecord {
  id: string;
  /** The YouTube id, e.g. "u6ibN6o3dXA". */
  youtubeId: string;
  title: string;
  tag: string;
  /** Watch link; filled from the id when left empty. */
  href: string;
  thumbnail: string;
  status: ContentStatus;
  updatedAt: string;
}

/** Search/social metadata for one fixed page of the site. */
export interface PageSeo {
  title: string;
  description: string;
  /** Comma-separated. */
  keywords: string;
  /** The address search engines should treat as this page's real URL. */
  canonical: string;
  ogImage: string;
  index: boolean;
  follow: boolean;
}

/* -------------------------------------------------------------------------- */
/*                              settings / site                               */
/* -------------------------------------------------------------------------- */

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteSettings {
  siteName: string;
  doctorName: string;
  tagline: string;
  description: string;
  logo: string;
  favicon: string;
  /** Public — rendered on the site. */
  socials: SocialLink[];
  /** Public clinic contact details, printed in the footer and the CTA band. */
  contact: HomeContact;
  /** SEO for the two fixed public pages, editable from the panel. */
  pageSeo: { home: PageSeo; blog: PageSeo };
  defaultSeo: {
    title: string;
    description: string;
    image: string;
    index: boolean;
    follow: boolean;
  };
  /** Integrations. Both values are public and are rendered into the page. */
  integrations: {
    /** Digits only, country code included; builds the wa.me link. */
    whatsappNumber: string;
    /**
     * Google Search Console's HTML-tag token. The site renders it as a meta tag;
     * it is read at build time, so a change needs a redeploy.
     */
    searchConsoleToken: string;
  };
  updatedAt: string;
  updatedBy: string;
}

/* -------------------------------------------------------------------------- */
/*                               account / auth                               */
/* -------------------------------------------------------------------------- */

export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: "owner" | "editor";
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SessionRecord {
  id: string;
  accountId: string;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent: string;
  ip: string;
}

export interface AccountFile {
  accounts: AdminAccount[];
  sessions: SessionRecord[];
  /** Signs the session cookie; generated once, never leaves the server. */
  sessionSecret: string;
  seededAt: string;
}

/* -------------------------------------------------------------------------- */
/*                                  activity                                  */
/* -------------------------------------------------------------------------- */

export interface ActivityEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  href: string;
}
