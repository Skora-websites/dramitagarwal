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

/* -------------------------------------------------------------------------- */
/*                    style-based markup → semantic markup                    */
/* -------------------------------------------------------------------------- */

/** Block-level children mean a wrapper is layout, not a paragraph. */
const BLOCK_TAGS = new Set([
  "p", "div", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li",
  "blockquote", "pre", "figure", "figcaption", "table", "thead", "tbody",
  "tfoot", "tr", "td", "th", "caption", "hr", "section", "article",
]);

function parseStyle(style: string): Record<string, string> {
  const props: Record<string, string> = {};
  for (const part of style.split(";")) {
    const [rawProp, ...rest] = part.split(":");
    const prop = rawProp.trim().toLowerCase();
    const value = rest.join(":").trim().toLowerCase();
    if (prop && value) props[prop] = value;
  }
  return props;
}

function unwrap(element: Element) {
  const parent = element.parentNode;
  if (!parent) return;
  while (element.firstChild) parent.insertBefore(element.firstChild, element);
  parent.removeChild(element);
}

function wrap(strength: Element, tagNames: string[], doc: Document): Element {
  let outer: Element | null = null;
  let inner: Element | null = null;
  for (const name of tagNames) {
    const created = doc.createElement(name);
    if (inner) inner.appendChild(created);
    else outer = created;
    inner = created;
  }
  if (!outer || !inner) return strength;
  while (strength.firstChild) inner.appendChild(strength.firstChild);
  return outer;
}

/**
 * PDF and Google Docs copies carry formatting only as inline styles on spans,
 * and Docs wraps the whole document in `<b style="font-weight:normal">`. That
 * markup survives a round trip through the sanitizer but gives the editor no
 * bold/italic buttons to light up and no tags for the site's own CSS to style.
 * This pass converts the styles to real tags, so what was pasted looks like what
 * was formatted.
 */
function semanticise(root: HTMLElement, doc: Document) {
  for (const span of [...root.querySelectorAll("span")]) {
    const style = span.getAttribute("style");
    if (!style) {
      unwrap(span);
      continue;
    }

    const props = parseStyle(style);
    const weight = props["font-weight"] ?? "";
    const bold = weight === "bold" || weight === "bolder" || Number(weight) >= 600;
    const italic = props["font-style"] === "italic" || props["font-style"] === "oblique";
    const decoration = props["text-decoration"] ?? props["text-decoration-line"] ?? "";
    const underline = decoration.includes("underline");
    const strike = decoration.includes("line-through");

    if (bold || italic || underline || strike) {
      const kept = { ...props };
      if (bold) delete kept["font-weight"];
      if (italic) delete kept["font-style"];
      if (underline || strike) delete kept["text-decoration"];

      const tags = [
        ...(bold ? ["strong"] : []),
        ...(italic ? ["em"] : []),
        ...(underline ? ["u"] : []),
        ...(strike ? ["s"] : []),
      ];
      const wrapped = wrap(span, tags, doc);
      // Whatever was not turned into a tag (colour, size, alignment) rides on
      // the outermost new tag, because the old span is about to leave.
      const remaining = Object.entries(kept)
        .map(([prop, value]) => `${prop}: ${value}`)
        .join("; ");
      if (remaining) wrapped.setAttribute("style", remaining);
      span.parentNode?.insertBefore(wrapped, span);
      span.remove();
      continue;
    }

    // A span with nothing left to say is noise.
    if (!span.getAttribute("style") && !span.getAttribute("class")) unwrap(span);
  }

  // Google Docs indents the whole draft with a bold wrapper set to normal weight.
  for (const element of [...root.querySelectorAll("b, strong")]) {
    const style = element.getAttribute("style") ?? "";
    if (/font-weight:\s*(normal|400)/i.test(style)) unwrap(element);
  }

  // PDF copies produce one <div> per line. A div with no block inside is a
  // paragraph, and the article stylesheet gives paragraphs their rhythm.
  for (const div of [...root.querySelectorAll("div")]) {
    if (!div.isConnected) continue;
    const hasBlock = [...div.children].some((child) =>
      BLOCK_TAGS.has(child.tagName.toLowerCase()),
    );
    if (hasBlock) {
      unwrap(div);
      continue;
    }
    const paragraph = doc.createElement("p");
    for (const attribute of [...div.attributes]) {
      paragraph.setAttribute(attribute.name, attribute.value);
    }
    while (div.firstChild) paragraph.appendChild(div.firstChild);
    div.replaceWith(paragraph);
  }

  // Empty paragraphs and spans left behind by the paste add blank gaps.
  for (const element of [...root.querySelectorAll("p, span")]) {
    if (element.children.length) continue;
    if (element.querySelector("img, br")) continue;
    if ((element.textContent ?? "").replace(/\u00a0/g, " ").trim()) continue;
    element.remove();
  }
}

/** Clipboard HTML → editor-ready HTML. */
export function cleanPastedHtml(html: string): string {
  if (!html) return "";
  if (typeof window === "undefined") return html;

  const doc = new window.DOMParser().parseFromString(html, "text/html");
  walk(doc.body, doc);
  semanticise(doc.body, doc);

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

/**
 * Images the clipboard embedded as base64 (Word, Google Docs and PDF copies do
 * this). They have to be uploaded, because the article HTML may not carry
 * data: URLs.
 */
export function embeddedImageSources(html: string): string[] {
  if (!html || typeof window === "undefined") return [];
  const doc = new window.DOMParser().parseFromString(html, "text/html");
  const found = new Set<string>();
  for (const img of doc.querySelectorAll("img[src]")) {
    const src = img.getAttribute("src") ?? "";
    if (/^data:image\//i.test(src)) found.add(src);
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
