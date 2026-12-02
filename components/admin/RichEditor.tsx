"use client";

/**
 * Rich-text editor for article bodies.
 *
 * It is a `contentEditable` surface rather than an iframe editor: the paste
 * handler can read `text/html` straight off the clipboard event, tidy it, re-host
 * its images through the panel's upload path, and only then drop it in. The value
 * travels to the server in a hidden `contentHtml` field and is sanitised there.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { rehostImageAction } from "@/lib/admin/actions";
import {
  cleanPastedHtml,
  remoteImageSources,
  replaceImageSources,
} from "@/lib/admin/rich-paste";

type Tool = {
  label: string;
  title: string;
  command: string;
  value?: string;
  /** Block-level commands need the current block, not a selection. */
  block?: boolean;
};

const TOOLS: Tool[] = [
  { label: "B", title: "Bold", command: "bold" },
  { label: "I", title: "Italic", command: "italic" },
  { label: "U", title: "Underline", command: "underline" },
  { label: "H2", title: "Heading 2", command: "formatBlock", value: "h2" },
  { label: "H3", title: "Heading 3", command: "formatBlock", value: "h3" },
  { label: "P", title: "Paragraph", command: "formatBlock", value: "p" },
  { label: "• List", title: "Bulleted list", command: "insertUnorderedList" },
  { label: "1. List", title: "Numbered list", command: "insertOrderedList" },
  { label: "Quote", title: "Quote", command: "formatBlock", value: "blockquote" },
  { label: "Align ←", title: "Align left", command: "justifyLeft" },
  { label: "Align ↔", title: "Align centre", command: "justifyCenter" },
  { label: "Align →", title: "Align right", command: "justifyRight" },
  { label: "Link", title: "Insert link", command: "createLink" },
  { label: "Unlink", title: "Remove link", command: "unlink" },
  { label: "Clear", title: "Clear formatting", command: "removeFormat" },
];

/**
 * Insert a cleaned HTML string at the caret.
 *
 * `document.execCommand("insertHTML")` runs the fragment through the browser's
 * editing pipeline, which silently drops presentational attributes such as a
 * table's `border-collapse` style. Building a range and inserting the nodes
 * ourselves keeps exactly what the allowlist approved.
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

  range.deleteContents();
  for (const node of nodes) range.insertNode(node);

  const after = document.createRange();
  after.setStartAfter(nodes[nodes.length - 1]);
  after.collapse(true);
  selection.removeAllRanges();
  selection.addRange(after);
}

export default function RichEditor({
  initialHtml,
  onChange,
  error,
}: {
  initialHtml: string;
  onChange?: (html: string) => void;
  error?: string;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState(initialHtml);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const exec = (tool: Tool) => {
    const element = surface.current;
    if (!element) return;
    element.focus();
    document.execCommand("styleWithCSS", false, "true");

    if (tool.command === "createLink") {
      const url = window.prompt("Link URL", "https://");
      if (!url) return;
      if (!/^(https?:|mailto:|tel:|\/|#)/i.test(url.trim())) {
        setNotice("Only http(s), mailto:, tel: or site links are allowed.");
        return;
      }
      document.execCommand("createLink", false, url.trim());
    } else {
      document.execCommand(tool.command, false, tool.value);
    }

    setNotice(null);
    commit(element.innerHTML);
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
    if (remote.length) {
      setPending(`Importing ${remote.length} image${remote.length === 1 ? "" : "s"}…`);
      const mapping = new Map<string, string>();

      await Promise.all(
        remote.map(async (src) => {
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
      );

      if (mapping.size) cleaned = replaceImageSources(cleaned, mapping);
      setPending(null);
      if (mapping.size < remote.length) {
        setNotice(
          `${remote.length - mapping.size} pasted image${
            remote.length - mapping.size === 1 ? "" : "s"
          } could not be imported — kept the original link${remote.length - mapping.size === 1 ? "" : "s"}.`,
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

  return (
    <div className="admin-rich">
      <div className="admin-rich-toolbar" role="toolbar" aria-label="Formatting">
        {TOOLS.map((tool) => (
          <button
            key={tool.label}
            type="button"
            className="admin-rich-tool"
            title={tool.title}
            aria-label={tool.title}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => exec(tool)}
          >
            {tool.label}
          </button>
        ))}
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
            Paste from Word, Google Docs or a web page — headings, lists, tables,
            colours and links are kept; scripts and Office junk are dropped.
          </span>
        ) : null}
      </div>

      {error ? <span className="admin-error">{error}</span> : null}
    </div>
  );
}
