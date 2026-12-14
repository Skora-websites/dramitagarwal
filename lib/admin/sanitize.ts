/**
 * The one place blog HTML is allowed to exist.
 *
 * Admin content arrives as rich HTML now (paste from Word / Docs / the web), so
 * every path that touches it goes through this allowlist: the editor preview,
 * the save action, and the public pages (defence in depth — stored content is
 * sanitised again on the way out).
 *
 * The brief is narrow on purpose: keep the formatting a clinic article needs and
 * drop everything executable. No scripts, no event handlers, no javascript: URLs,
 * no iframes, no Office meta junk.
 */

import sanitizeHtml from "sanitize-html";

/** Inline styles that survive: formatting, not layout tricks. */
const STYLE_RULES: Record<string, RegExp[]> = {
  "text-align": [/^(left|right|center|justify)$/],
  color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
  "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
  "font-weight": [/^(normal|bold|bolder|lighter|[1-9]00)$/],
  "font-style": [/^(normal|italic|oblique)$/],
  "text-decoration": [/^(none|underline|line-through|overline)(\s+(underline|line-through|overline))*$/],
  "font-size": [/^\d+(\.\d+)?(px|pt|em|rem|%)$/],
  "margin-left": [/^\d+(\.\d+)?(px|pt|em|rem|%)$/],
  border: [/^[\w\s#.,%()-]+$/],
  "border-collapse": [/^(collapse|separate)$/],
  padding: [/^[\w\s.%]+$/],
};

/** sanitize-html wants { tag: { property: rules } }; "*" applies to every tag. */
const ALLOWED_STYLES: Record<string, Record<string, RegExp[]>> = {
  "*": STYLE_RULES,
};

const ALLOWED_TAGS = [
  "p", "br", "hr", "div", "span",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup", "mark", "small",
  "blockquote", "pre", "code",
  "ul", "ol", "li",
  "a",
  "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
];

const TAG_ATTRIBUTES: Record<string, string[]> = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "title", "width", "height"],
  td: ["colspan", "rowspan"],
  th: ["colspan", "rowspan", "scope"],
  ol: ["start", "type"],
  ul: ["type"],
  table: ["border", "cellpadding", "cellspacing"],
  col: ["span", "width"],
  colgroup: ["span"],
};

/**
 * `style` is listed on every tag, not only under `all`. sanitize-html checks the
 * inline-style allowlist against the tag's own list, so a colour on `<strong>`
 * would otherwise be stripped even though `all: ["style"]` is set.
 */
const ALLOWED_ATTRIBUTES: Record<string, string[]> = {
  all: ["style"],
  ...Object.fromEntries(
    ALLOWED_TAGS.map((tag) => [tag, [...(TAG_ATTRIBUTES[tag] ?? []), "style"]]),
  ),
};

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: ALLOWED_ATTRIBUTES,
  allowedStyles: ALLOWED_STYLES,
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https"] },
  allowProtocolRelative: false,
  // Anything office-shaped (mso-*, o:p, conditional comments) never survives.
  exclusiveFilter: (frame) => {
    if (frame.tag === "a" && frame.attribs && typeof frame.attribs.href === "string") {
      if (/^\s*javascript:/i.test(frame.attribs.href)) return true;
    }
    return false;
  },
  transformTags: {
    // Links open safely, and remote images keep https only.
    a: (tagName, attribs) => {
      const href = typeof attribs.href === "string" ? attribs.href : "";
      const external = /^https?:/i.test(href);
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(external ? { rel: "noopener noreferrer" } : {}),
        },
      };
    },
  },
  nonTextTags: ["script", "style", "meta", "link", "iframe", "object", "embed", "noscript"],
  parser: { lowerCaseTags: true },
};

/** Clean admin-submitted blog HTML. */
export function sanitizeBlogHtml(html: string): string {
  if (!html) return "";
  return sanitizeHtml(html, OPTIONS).trim();
}

/** Plain text of any HTML, collapsed — used for description fallbacks. */
export function htmlToPlainText(html: string): string {
  if (!html) return "";
  const withoutBlocks = html
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|blockquote|figure)>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ");
  const text = sanitizeHtml(withoutBlocks, { allowedTags: [], allowedAttributes: {} });
  return decodeEntities(text).replace(/\s+/g, " ").trim();
}

/** A plain-text excerpt of at most `limit` characters, with an ellipsis. */
export function plainExcerpt(html: string, limit = 160): string {
  const text = htmlToPlainText(html);
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit).replace(/[\s,;:.!?-]+$/, "");
  return `${cut}...`;
}

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
};

function decodeEntities(value: string): string {
  return value
    .replace(/&[a-z]+;|&#\d+;/gi, (entity) => {
      const named = ENTITIES[entity.toLowerCase()];
      if (named) return named;
      const numeric = /^&#(\d+);$/.exec(entity);
      if (numeric) return String.fromCodePoint(Number(numeric[1]));
      return entity;
    })
    .replace(/\u00a0/g, " ");
}

/** Blocks (the old editor model) → HTML, so legacy posts keep rendering. */
export function blocksToHtml(
  blocks: { type: string; text?: string; items?: string[]; src?: string; alt?: string; caption?: string }[],
): string {
  const escape = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  return blocks
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `<h2>${escape(block.text ?? "")}</h2>`;
        case "paragraph":
          return `<p>${escape(block.text ?? "")}</p>`;
        case "list":
          return `<ul>${(block.items ?? [])
            .map((item) => `<li>${escape(item)}</li>`)
            .join("")}</ul>`;
        case "quote":
          return `<blockquote><p>${escape(block.text ?? "")}</p></blockquote>`;
        case "image":
          return `<figure><img src="${escape(block.src ?? "")}" alt="${escape(
            block.alt ?? "",
          )}" />${block.caption ? `<figcaption>${escape(block.caption)}</figcaption>` : ""}</figure>`;
        case "divider":
          return "<hr />";
        default:
          return "";
      }
    })
    .join("\n");
}

/**
 * Structured data embedded in a `<script>` block must not contain a literal `<`.
 * One `</script>` inside a headline would end the block early and turn the rest of
 * the JSON into markup. Escaping to `\u003c` keeps the JSON valid and inert.
 */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
