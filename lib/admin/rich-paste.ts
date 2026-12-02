/**
 * Client-side clean-up for pasted HTML.
 *
 * This is a *tidying* pass, not the security boundary — the server allowlist in
 * `lib/admin/sanitize.ts` runs on save and again on render. Its job is to turn a
 * Word / Google Docs clipboard payload into the shapes our editor and stylesheet
 * understand, and to drop the Office junk that would otherwise bloat the body.
 */

const ALLOWED_TAGS = new Set([
  "p", "br", "hr", "div", "span",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "strike", "sub", "sup", "mark", "small",
  "blockquote", "pre", "code",
  "ul", "ol", "li",
  "a",
  "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col",
]);

/** Elements that are removed entirely, contents included. */
const DROP_TAGS = new Set([
  "script", "style", "meta", "link", "iframe", "object", "embed", "noscript",
  "template", "form", "input", "button", "select", "textarea", "svg", "math",
]);

const KEEP_ATTRIBUTES: Record<string, string[]> = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "title", "width", "height"],
  td: ["colspan", "rowspan", "style"],
  th: ["colspan", "rowspan", "style", "scope"],
  ol: ["start", "type"],
  ul: ["type"],
  table: ["style", "border", "cellpadding", "cellspacing"],
  col: ["span", "width"],
  colgroup: ["span"],
  "*": ["style"],
};

const ALLOWED_STYLE_PROPS = new Set([
  "text-align", "color", "background-color", "font-weight", "font-style",
  "text-decoration", "font-size", "margin-left", "border", "border-collapse",
  "padding",
]);

const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i;

function cleanStyle(element: HTMLElement) {
  const style = element.getAttribute("style");
  if (!style) return;

  const kept = style
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [rawProp, ...rest] = part.split(":");
      const prop = rawProp.trim().toLowerCase();
      const value = rest.join(":").trim();
      return { prop, value };
    })
    .filter(({ prop, value }) => {
      if (!ALLOWED_STYLE_PROPS.has(prop)) return false;
      if (!value || /expression\s*\(|url\s*\(/i.test(value)) return false;
      return true;
    })
    .map(({ prop, value }) => `${prop}: ${value}`);

  if (kept.length) element.setAttribute("style", kept.join("; "));
  else element.removeAttribute("style");
}

function cleanAttributes(element: HTMLElement) {
  const tag = element.tagName.toLowerCase();
  const allowed = new Set([...(KEEP_ATTRIBUTES[tag] ?? []), ...KEEP_ATTRIBUTES["*"]]);

  for (const attribute of [...element.attributes]) {
    const name = attribute.name.toLowerCase();
    // The `style` attribute is filtered below, not deleted.
    if (name !== "style" && !allowed.has(name)) {
      element.removeAttribute(attribute.name);
      continue;
    }
    // Any inline handler or Office bookkeeping goes.
    if (name.startsWith("on") || name.startsWith("mso") || name.includes(":")) {
      element.removeAttribute(attribute.name);
    }
  }

  if (tag === "a") {
    const href = element.getAttribute("href") ?? "";
    if (!SAFE_HREF.test(href.trim())) element.removeAttribute("href");
    if (element.getAttribute("target") === "_blank") {
      element.setAttribute("rel", "noopener noreferrer");
    }
  }

  if (tag === "img") {
    const src = element.getAttribute("src") ?? "";
    if (!/^(https?:|\/|data:image\/)/i.test(src.trim())) element.removeAttribute("src");
  }

  cleanStyle(element);
}

/** Walk and rewrite in place. Unknown elements are unwrapped, not dropped. */
function walk(node: Node, doc: Document) {
  for (const child of [...node.childNodes]) {
    if (child.nodeType === Node.COMMENT_NODE) {
      child.parentNode?.removeChild(child);
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;

    const element = child as HTMLElement;
    const tag = element.tagName.toLowerCase();

    // `o:p`, `w:sdt`, `v:shape` and friends: unwrap and keep their text.
    if (tag.includes(":")) {
      const wrapper = doc.createElement("span");
      wrapper.append(...[...element.childNodes]);
      element.replaceWith(wrapper);
      walk(wrapper, doc);
      continue;
    }

    if (DROP_TAGS.has(tag)) {
      element.remove();
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      // Special case: Word wraps everything in <html><body><font>, drop the shell.
      const shell = ["html", "body", "font", "center", "o:p"].includes(tag);
      if (shell) {
        const wrapper = doc.createElement("span");
        wrapper.append(...[...element.childNodes]);
        element.replaceWith(wrapper);
        walk(wrapper, doc);
        continue;
      }
      const wrapper = doc.createElement("span");
      wrapper.append(...[...element.childNodes]);
      element.replaceWith(wrapper);
      walk(wrapper, doc);
      continue;
    }

    cleanAttributes(element);
    walk(element, doc);
  }
}

/** Clipboard HTML → editor-ready HTML. */
export function cleanPastedHtml(html: string): string {
  if (!html) return "";
  if (typeof window === "undefined") return html;

  const doc = new window.DOMParser().parseFromString(html, "text/html");
  walk(doc.body, doc);

  // Word often leaves the whole draft inside one <span style="...">; strip any
  // wrapper that only carried mso styles (the attributes are gone by now).
  return doc.body.innerHTML.trim();
}

/** Every remote image in a fragment, de-duplicated. */
export function remoteImageSources(html: string): string[] {
  if (!html || typeof window === "undefined") return [];
  const doc = new window.DOMParser().parseFromString(html, "text/html");
  const found = new Set<string>();
  for (const img of doc.querySelectorAll("img[src]")) {
    const src = img.getAttribute("src") ?? "";
    if (/^https?:\/\//i.test(src)) found.add(src);
  }
  return [...found];
}

/** Swap remote sources for the re-hosted ones. */
export function replaceImageSources(
  html: string,
  mapping: Map<string, string>,
): string {
  if (!html || typeof window === "undefined") return html;
  const doc = new window.DOMParser().parseFromString(html, "text/html");
  for (const img of doc.querySelectorAll("img[src]")) {
    const src = img.getAttribute("src") ?? "";
    const replacement = mapping.get(src);
    if (replacement) img.setAttribute("src", replacement);
  }
  return doc.body.innerHTML.trim();
}

/** Plain text of a clipboard's HTML, for the no-HTML fallback path. */
export function htmlToPlainText(html: string): string {
  if (!html || typeof window === "undefined") return "";
  const doc = new window.DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}
