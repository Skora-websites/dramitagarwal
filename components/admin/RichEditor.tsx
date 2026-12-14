"use client";

/**
 * Rich-text (WYSIWYG) editor for article bodies.
 *
 * It is a `contentEditable` surface: what the writer sees is the markup that is
 * saved. The toolbar drives `document.execCommand`, the one editing API every
 * shipping browser still implements; `styleWithCSS` keeps the output as inline
 * styles, which the server allowlist in `lib/admin/sanitize.ts` accepts.
 *
 * Pasting is the interesting path: a Word, Google Docs or PDF copy arrives as
 * span soup. `lib/admin/rich-paste.ts` reads the `text/html` flavour, drops the
 * Office junk, turns style-only bold/italic/underline into real tags, keeps
 * links, lists and tables, and re-hosts remote images, so the paste lands as
 * close to the source layout as the article stylesheet allows.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { rehostImageAction, uploadImageAction } from "@/lib/admin/actions";
import {
  cleanPastedHtml,
  embeddedImageSources,
  remoteImageSources,
  replaceImageSources,
} from "@/lib/admin/rich-paste";

const BLOCKS = [
  { value: "p", label: "Paragraph" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
  { value: "h4", label: "Heading 4" },
  { value: "blockquote", label: "Quote" },
  { value: "pre", label: "Code block" },
];

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const escapeAttr = (value: string) => escapeHtml(value).replace(/'/g, "&#39;");

/** A bare domain is a link in the writer's head; make it one in the markup. */
function normaliseUrl(input: string): string {
  const value = input.trim();
  if (!value) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  if (value.startsWith("/") || value.startsWith("#")) return value;
  return `https://${value}`;
}

function safeUrl(input: string): string {
  const url = normaliseUrl(input);
  return /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : "";
}

/**
 * Insert a cleaned HTML string at the caret.
 *
 * `document.execCommand("insertHTML")` runs the fragment through the browser's
 * editing pipeline, which silently drops presentational attributes such as a
 * table's `border-collapse`. Building the nodes ourselves keeps what the paste
 * cleaner approved.
 */
function insertHtmlAtCaret(container: HTMLDivElement, html: string) {
  const selection = window.getSelection();
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const nodes = [...parsed.body.childNodes].map((node) =>
    document.importNode(node, true),
  );
  if (!nodes.length) return;

  if (!selection || selection.rangeCount === 0) {
    for (const node of nodes) container.appendChild(node);
    return;
  }

  const range = selection.getRangeAt(0);
  if (!container.contains(range.commonAncestorContainer)) {
    for (const node of nodes) container.appendChild(node);
    return;
  }

  // One fragment, one insert: inserting nodes one at a time reverses them,
  // because the range start stays put in front of each new node.
  const fragment = document.createDocumentFragment();
  for (const node of nodes) fragment.appendChild(node);

  range.deleteContents();
  range.insertNode(fragment);

  const after = document.createRange();
  after.setStartAfter(nodes[nodes.length - 1]);
  after.collapse(true);
  selection.removeAllRanges();
  selection.addRange(after);
}

type LinkState = { url: string; text: string; newTab: boolean };
type ImageState = { url: string; alt: string; caption: string };
type TableState = { rows: number; cols: number; header: boolean };

export default function RichEditor({
  initialHtml,
  images = [],
  onChange,
  error,
}: {
  initialHtml: string;
  images?: string[];
  onChange?: (html: string) => void;
  error?: string;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [html, setHtml] = useState(initialHtml);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [block, setBlock] = useState("p");
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [link, setLink] = useState<LinkState | null>(null);
  const [image, setImage] = useState<ImageState | null>(null);
  const [table, setTable] = useState<TableState | null>(null);

  // Paint the initial HTML exactly once; after that the DOM is the source.
  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    if (element.innerHTML !== initialHtml) element.innerHTML = initialHtml;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = useCallback(
    (next: string) => {
      setHtml(next);
      onChange?.(next);
    },
    [onChange],
  );

  /** Toolbar buttons show what the caret is inside right now. */
  const refreshState = useCallback(() => {
    const element = surface.current;
    if (!element) return;
    const selection = window.getSelection();
    if (!selection || !selection.anchorNode || !element.contains(selection.anchorNode)) {
      return;
    }
    const state = (command: string) => {
      try {
        return document.queryCommandState(command);
      } catch {
        return false;
      }
    };
    setActive({
      bold: state("bold"),
      italic: state("italic"),
      underline: state("underline"),
      strike: state("strikeThrough"),
      sup: state("superscript"),
      sub: state("subscript"),
      ul: state("insertUnorderedList"),
      ol: state("insertOrderedList"),
      left: state("justifyLeft"),
      center: state("justifyCenter"),
      right: state("justifyRight"),
      justify: state("justifyFull"),
    });
    try {
      const value = (
        document.queryCommandValue("formatBlock") || "p"
      ).toLowerCase().replace(/[<>]/g, "");
      setBlock(BLOCKS.some((entry) => entry.value === value) ? value : "p");
    } catch {
      setBlock("p");
    }
  }, []);

  useEffect(() => {
    const onSelectionChange = () => refreshState();
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [refreshState]);

  const closePanels = () => {
    setLink(null);
    setImage(null);
    setTable(null);
  };

  const apply = (command: string, value?: string) => {
    const element = surface.current;
    if (!element) return;
    element.focus();
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(command, false, value);
    commit(element.innerHTML);
    refreshState();
    setNotice(null);
  };

  /** Remember the caret before a panel's input steals focus. */
  const rememberSelection = () => {
    const selection = window.getSelection();
    savedRange.current =
      selection && selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
  };

  const restoreSelection = () => {
    const element = surface.current;
    if (!element) return;
    element.focus();
    const range = savedRange.current;
    if (!range) return;
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const openLinkPanel = () => {
    const selection = window.getSelection();
    rememberSelection();
    const selected = selection ? selection.toString() : "";
    const anchor =
      selection && selection.anchorNode
        ? (selection.anchorNode as Node).parentElement?.closest("a")
        : null;
    setImage(null);
    setTable(null);
    setLink({
      url: anchor?.getAttribute("href") ?? "",
      text: selected || anchor?.textContent || "",
      newTab: anchor ? anchor.getAttribute("target") === "_blank" : true,
    });
  };

  const applyLink = () => {
    const element = surface.current;
    if (!element || !link) return;
    const url = safeUrl(link.url);
    if (!url) {
      setNotice("Only http(s), mailto:, tel: or site links are allowed.");
      return;
    }
    restoreSelection();

    const selection = window.getSelection();
    const hasText = Boolean(selection && selection.toString().trim());
    if (hasText) {
      document.execCommand("styleWithCSS", false, "true");
      document.execCommand("createLink", false, url);
    } else {
      const label = link.text.trim() || url;
      insertHtmlAtCaret(
        element,
        `<a href="${escapeAttr(url)}">${escapeHtml(label)}</a>`,
      );
    }

    // Set the target on whatever anchor now holds the caret.
    const after = window.getSelection();
    const anchor =
      after && after.anchorNode
        ? (after.anchorNode as Node).parentElement?.closest("a")
        : null;
    if (anchor) {
      if (link.newTab) anchor.setAttribute("target", "_blank");
      else anchor.removeAttribute("target");
    }

    commit(element.innerHTML);
    setLink(null);
    setNotice(null);
    refreshState();
  };

  const insertImage = () => {
    const element = surface.current;
    if (!element || !image) return;
    const src = safeUrl(image.url);
    if (!src) {
      setNotice("Choose an image from the library, or enter a full https:// address.");
      return;
    }
    restoreSelection();
    const caption = image.caption.trim();
    insertHtmlAtCaret(
      element,
      `<figure><img src="${escapeAttr(src)}" alt="${escapeAttr(
        image.alt.trim(),
      )}" />${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}</figure><p><br /></p>`,
    );
    commit(element.innerHTML);
    setImage(null);
    setNotice(null);
  };

  const insertTable = () => {
    const element = surface.current;
    if (!element || !table) return;
    const rows = Math.min(Math.max(table.rows, 1), 20);
    const cols = Math.min(Math.max(table.cols, 1), 8);
    const head = table.header
      ? `<thead><tr>${Array.from({ length: cols }, () => "<th><br /></th>").join("")}</tr></thead>`
      : "";
    const body = Array.from(
      { length: rows },
      () => `<tr>${Array.from({ length: cols }, () => "<td><br /></td>").join("")}</tr>`,
    ).join("");
    restoreSelection();
    insertHtmlAtCaret(element, `<table>${head}<tbody>${body}</tbody></table><p><br /></p>`);
    commit(element.innerHTML);
    setTable(null);
    setNotice(null);
  };

  /** A library click inserts straight away; the fields stay for a custom URL. */
  const insertImageFromLibrary = (src: string) => {
    const element = surface.current;
    if (!element) return;
    const name = src.split("/").pop() ?? "";
    const alt =
      image?.alt.trim() || name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");
    const caption = image?.caption.trim() ?? "";
    restoreSelection();
    insertHtmlAtCaret(
      element,
      `<figure><img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" />${
        caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""
      }</figure><p><br /></p>`,
    );
    commit(element.innerHTML);
    setImage(null);
    setNotice(null);
  };

  /** Paste: keep the rich flavour, tidy it, re-host images, then insert. */
  const onPaste = async (event: React.ClipboardEvent<HTMLDivElement>) => {
    const data = event.clipboardData;
    const clipboardHtml = data.getData("text/html");
    const clipboardText = data.getData("text/plain");

    // No HTML flavour (or an empty one): let the browser paste plain text.
    if (!clipboardHtml || !clipboardHtml.trim()) return;

    event.preventDefault();
    let cleaned = cleanPastedHtml(clipboardHtml);

    const remote = remoteImageSources(cleaned);
    const embedded = embeddedImageSources(cleaned);
    const total = remote.length + embedded.length;

    if (total) {
      setPending(`Importing ${total} image${total === 1 ? "" : "s"}…`);
      const mapping = new Map<string, string>();

      await Promise.all([
        ...remote.map(async (src) => {
          const form = new FormData();
          form.set("url", src);
          try {
            const result = await rehostImageAction({ ok: false, message: "" }, form);
            // A failed fetch keeps the original remote URL — never drops the
            // image. So does a thrown error (offline, expired session): the
            // paste must survive either way, and the notice below accounts for it.
            if (result.ok && result.value) mapping.set(src, result.value);
          } catch {
            /* counted as not imported */
          }
        }),
        ...embedded.map(async (src) => {
          try {
            // A data: URL becomes a real upload, because the stored article may
            // not carry base64 payloads.
            const blob = await (await fetch(src)).blob();
            const extension = (blob.type.split("/")[1] || "png").replace(/[^a-z0-9]/gi, "");
            const file = new File([blob], `pasted-image.${extension}`, {
              type: blob.type,
            });
            const form = new FormData();
            form.set("file", file);
            const result = await uploadImageAction({ ok: false, message: "" }, form);
            if (result.ok && result.value) mapping.set(src, result.value);
          } catch {
            /* counted as not imported */
          }
        }),
      ]);

      if (mapping.size) cleaned = replaceImageSources(cleaned, mapping);
      setPending(null);
      if (mapping.size < total) {
        const missing = total - mapping.size;
        setNotice(
          `${missing} pasted image${missing === 1 ? "" : "s"} could not be imported — ` +
            `${missing === 1 ? "it keeps" : "they keep"} the original link, and an embedded one is dropped on save.`,
        );
      }
    }

    const element = surface.current;
    if (!element) return;

    if (cleaned) {
      insertHtmlAtCaret(element, cleaned);
      commit(element.innerHTML);
    } else if (clipboardText) {
      // Cleaned down to nothing: fall back to the plain flavour.
      document.execCommand("insertText", false, clipboardText);
      commit(element.innerHTML);
    }
  };

  const words = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;

  const tool = (options: {
    command: string;
    value?: string;
    label: string;
    title: string;
    stateKey?: string;
    className?: string;
  }) => (
    <button
      key={`${options.command}-${options.value ?? ""}-${options.label}`}
      type="button"
      className={`admin-rich-tool${options.className ? ` ${options.className}` : ""}`}
      title={options.title}
      aria-label={options.title}
      aria-pressed={options.stateKey ? Boolean(active[options.stateKey]) : undefined}
      data-active={options.stateKey && active[options.stateKey] ? "true" : undefined}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => apply(options.command, options.value)}
    >
      {options.label}
    </button>
  );

  return (
    <div className="admin-rich">
      <div className="admin-rich-tools">
        <div className="admin-rich-toolbar" role="toolbar" aria-label="Formatting">
          <div className="admin-rich-group">
            {tool({ command: "undo", label: "↶", title: "Undo" })}
            {tool({ command: "redo", label: "↷", title: "Redo" })}
          </div>

          <div className="admin-rich-group">
            <select
              className="admin-rich-select"
              aria-label="Text style"
              value={block}
              onChange={(event) => apply("formatBlock", event.target.value)}
              onMouseDown={rememberSelection}
            >
              {BLOCKS.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-rich-group">
            {tool({ command: "bold", label: "B", title: "Bold (Ctrl+B)", stateKey: "bold" })}
            {tool({ command: "italic", label: "I", title: "Italic (Ctrl+I)", stateKey: "italic" })}
            {tool({ command: "underline", label: "U", title: "Underline (Ctrl+U)", stateKey: "underline" })}
            {tool({ command: "strikeThrough", label: "S", title: "Strikethrough", stateKey: "strike" })}
            {tool({ command: "superscript", label: "x²", title: "Superscript", stateKey: "sup" })}
            {tool({ command: "subscript", label: "x₂", title: "Subscript", stateKey: "sub" })}
          </div>

          <div className="admin-rich-group">
            <label className="admin-rich-colour" title="Text colour">
              <span aria-hidden="true">A</span>
              <input
                type="color"
                aria-label="Text colour"
                defaultValue="#0c1f33"
                onMouseDown={rememberSelection}
                onChange={(event) => apply("foreColor", event.target.value)}
              />
            </label>
            <label className="admin-rich-colour admin-rich-colour--mark" title="Highlight colour">
              <span aria-hidden="true">▮</span>
              <input
                type="color"
                aria-label="Highlight colour"
                defaultValue="#fff3a3"
                onMouseDown={rememberSelection}
                onChange={(event) => apply("hiliteColor", event.target.value)}
              />
            </label>
            {tool({ command: "removeFormat", label: "Clear", title: "Clear formatting" })}
          </div>

          <div className="admin-rich-group">
            {tool({ command: "insertUnorderedList", label: "• List", title: "Bulleted list", stateKey: "ul" })}
            {tool({ command: "insertOrderedList", label: "1. List", title: "Numbered list", stateKey: "ol" })}
            {tool({ command: "formatBlock", value: "blockquote", label: "Quote", title: "Quote" })}
          </div>

          <div className="admin-rich-group">
            {tool({ command: "justifyLeft", label: "⬅", title: "Align left", stateKey: "left" })}
            {tool({ command: "justifyCenter", label: "↔", title: "Align centre", stateKey: "center" })}
            {tool({ command: "justifyRight", label: "➡", title: "Align right", stateKey: "right" })}
            {tool({ command: "justifyFull", label: "☰", title: "Justify", stateKey: "justify" })}
          </div>

          <div className="admin-rich-group">
            <button
              type="button"
              className="admin-rich-tool"
              data-active={link ? "true" : undefined}
              aria-expanded={Boolean(link)}
              title="Add or edit a link (Ctrl+K)"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => (link ? closePanels() : openLinkPanel())}
            >
              Link
            </button>
            {tool({ command: "unlink", label: "Unlink", title: "Remove link" })}
            <button
              type="button"
              className="admin-rich-tool"
              data-active={image ? "true" : undefined}
              aria-expanded={Boolean(image)}
              title="Insert an image"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (image) {
                  closePanels();
                  return;
                }
                rememberSelection();
                setLink(null);
                setTable(null);
                setImage({ url: "", alt: "", caption: "" });
              }}
            >
              Image
            </button>
            <button
              type="button"
              className="admin-rich-tool"
              data-active={table ? "true" : undefined}
              aria-expanded={Boolean(table)}
              title="Insert a table"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (table) {
                  closePanels();
                  return;
                }
                rememberSelection();
                setLink(null);
                setImage(null);
                setTable({ rows: 3, cols: 3, header: true });
              }}
            >
              Table
            </button>
            {tool({ command: "insertHorizontalRule", label: "―", title: "Divider" })}
          </div>
        </div>

        {link ? (
          <div className="admin-rich-popover" role="dialog" aria-label="Link">
            <div className="admin-rich-popover-row">
              <label className="admin-field">
                <span className="admin-label">Link address</span>
                <input
                  className="admin-input"
                  value={link.url}
                  placeholder="https://example.com/page"
                  autoFocus
                  onChange={(event) => setLink({ ...link, url: event.target.value })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      applyLink();
                    }
                  }}
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Link text (when nothing is selected)</span>
                <input
                  className="admin-input"
                  value={link.text}
                  placeholder="Read the guide"
                  onChange={(event) => setLink({ ...link, text: event.target.value })}
                />
              </label>
            </div>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={link.newTab}
                onChange={(event) => setLink({ ...link, newTab: event.target.checked })}
              />
              <span>Open in a new tab</span>
            </label>
            <div className="admin-btn-row">
              <button type="button" className="admin-btn admin-btn--sm" onClick={applyLink}>
                Apply link
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm"
                onClick={() => {
                  restoreSelection();
                  apply("unlink");
                  setLink(null);
                }}
              >
                Remove link
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm"
                onClick={() => setLink(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {image ? (
          <div className="admin-rich-popover" role="dialog" aria-label="Image">
            <div className="admin-rich-popover-row">
              <label className="admin-field">
                <span className="admin-label">Image address</span>
                <input
                  className="admin-input"
                  value={image.url}
                  placeholder="/images/… or https://…"
                  autoFocus
                  onChange={(event) => setImage({ ...image, url: event.target.value })}
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Alt text</span>
                <input
                  className="admin-input"
                  value={image.alt}
                  onChange={(event) => setImage({ ...image, alt: event.target.value })}
                />
              </label>
            </div>
            <label className="admin-field">
              <span className="admin-label">Caption (optional)</span>
              <input
                className="admin-input"
                value={image.caption}
                onChange={(event) => setImage({ ...image, caption: event.target.value })}
              />
            </label>

            {images.length ? (
              <div className="admin-rich-library" aria-label="Image library">
                {images.slice(0, 24).map((src) => (
                  <button
                    key={src}
                    type="button"
                    className="admin-rich-thumb"
                    data-active={image.url === src ? "true" : undefined}
                    title={src}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => insertImageFromLibrary(src)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="admin-btn-row">
              <button type="button" className="admin-btn admin-btn--sm" onClick={insertImage}>
                Insert image
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm"
                onClick={() => setImage(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {table ? (
          <div className="admin-rich-popover" role="dialog" aria-label="Table">
            <div className="admin-rich-popover-row">
              <label className="admin-field">
                <span className="admin-label">Rows</span>
                <input
                  className="admin-input"
                  type="number"
                  min={1}
                  max={20}
                  value={table.rows}
                  onChange={(event) =>
                    setTable({ ...table, rows: Number(event.target.value) })
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-label">Columns</span>
                <input
                  className="admin-input"
                  type="number"
                  min={1}
                  max={8}
                  value={table.cols}
                  onChange={(event) =>
                    setTable({ ...table, cols: Number(event.target.value) })
                  }
                />
              </label>
            </div>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={table.header}
                onChange={(event) => setTable({ ...table, header: event.target.checked })}
              />
              <span>Use the first row as headings</span>
            </label>
            <div className="admin-btn-row">
              <button type="button" className="admin-btn admin-btn--sm" onClick={insertTable}>
                Insert table
              </button>
              <button
                type="button"
                className="admin-btn admin-btn--ghost admin-btn--sm"
                onClick={() => setTable(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <div
        ref={surface}
        className="admin-rich-surface"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Article body"
        aria-invalid={error ? "true" : undefined}
        onInput={(event) => commit((event.target as HTMLDivElement).innerHTML)}
        onBlur={(event) => commit((event.target as HTMLDivElement).innerHTML)}
        onPaste={onPaste}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            openLinkPanel();
          }
          if (event.key === "Escape") closePanels();
        }}
        onKeyUp={refreshState}
        onMouseUp={refreshState}
      />

      <input type="hidden" name="contentHtml" value={html} />

      <div className="admin-rich-foot" aria-live="polite">
        {pending ? <span className="admin-rich-pending">{pending}</span> : null}
        {notice ? (
          <span className="admin-hint" role="status" aria-live="polite">
            {notice}
          </span>
        ) : null}
        {!pending && !notice ? (
          <span className="admin-hint">
            Paste from Word, Google Docs or a PDF: headings, bold, links, lists and
            tables are kept. Images from the web are copied into the site.
          </span>
        ) : null}
        <span className="admin-rich-count">{words} words</span>
      </div>

      {error ? <span className="admin-error">{error}</span> : null}
    </div>
  );
}
