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

export interface HomeAbout {
  caption: string;
  lead: string;
  image: string;
  highlights: { title: string; text: string }[];
  stats: { value: string; label: string }[];
}

export interface HomeCta {
  slogan: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  buttonHref: string;
  backgroundImage: string;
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
  about: HomeAbout;
  cta: HomeCta;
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
