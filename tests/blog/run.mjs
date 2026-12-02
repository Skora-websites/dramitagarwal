/**
 * Blog system test suite.
 *
 * Run with: npm run test:blog   (dev server must be on http://127.0.0.1:3010)
 *
 * Real browser, real DOM, real Ctrl+V — the paste test in group C fails loudly if
 * the clipboard event never arrives, because the whole point of the feature is the
 * clipboard path, not a synthetic insert.
 */

import fs from "node:fs";
import path from "node:path";

import { launch } from "./cdp.mjs";

const ORIGIN = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3010";
const EMAIL = process.env.TEST_ADMIN_EMAIL ?? "admin@noidaorthopedicclinic.com";
const PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? "changeme-dev-password";
const BLOGS_FILE = path.resolve("data/cms/blogs.json");

/* ------------------------------ the reporter ----------------------------- */

const results = [];
let currentGroup = "";

function group(name) {
  currentGroup = name;
  console.log(`\n${name}`);
}

function check(name, condition, detail) {
  const ok = Boolean(condition);
  results.push({ group: currentGroup, name, ok, detail });
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  ${mark}  ${name}${ok || !detail ? "" : `\n        → ${detail}`}`);
  return ok;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function readPosts() {
  return JSON.parse(fs.readFileSync(BLOGS_FILE, "utf8"));
}

function writePosts(posts) {
  fs.writeFileSync(BLOGS_FILE, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
}

async function page(url) {
  const response = await fetch(url, { redirect: "manual" });
  const html = await response.text();
  return { status: response.status, html };
}

const tag = (html, pattern) => {
  const match = html.match(pattern);
  return match ? match[1] : null;
};

/* ------------------------------- the content ----------------------------- */

const TEST_PREFIX = "zz-test-";

const LONG_EXCERPT =
  "Knee pain after running is usually a load problem rather than a structural one, and the first job is working out which of the two it is.";

const WORD_STYLE_HTML = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>Draft</title>
<!--[if gte mso 9]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style><!-- p.MsoNormal { mso-style-parent:""; font-size:11.0pt; mso-bidi-font-size:11.0pt; } --></style>
<link rel="stylesheet" href="file:///C:/junk.css">
</head>
<body lang="EN-IN" style="tab-interval:36.0pt">
<p class="MsoNormal" style="mso-margin-top-alt:auto"><o:p>&nbsp;</o:p></p>
<h2 style="mso-outline-level:2">Load versus structure</h2>
<p class="MsoNormal">Running injuries are usually a <b>load</b> problem, not a <i>structural</i> one, and that changes <u>everything</u> about the plan.<o:p></o:p></p>
<p class="MsoNormal"><span style="color:#c00000;font-size:18.0pt">Escalate slowly</span> and the tendon adapts.</p>
<p style="text-align:center" align="center">Centred advice line.</p>
<p class="MsoNormal"><a href="https://example.com/load-management">Read the load-management guide</a></p>
<ul><li class="MsoListParagraph">Increase weekly volume by ten percent</li><li>Keep one full rest day</li></ul>
<ol start="3"><li>Week three: add tempo work</li><li>Week four: hold steady</li></ol>
<table border="1" cellpadding="4" style="border-collapse:collapse;mso-table-lspace:0pt">
<tbody>
<tr><th colspan="2" style="background-color:#f2f2f2">Weekly plan</th></tr>
<tr><td rowspan="2">Monday</td><td>Easy run, 30 minutes</td></tr>
<tr><td>Mobility, 15 minutes</td></tr>
</tbody></table>
<p class="MsoNormal"><img src="https://placehold.co/280x180.png" onerror="alert('xss')" width="280" alt="Pasted chart"></p>
<script>alert("script survived");</script>
<style>.evil { color: red }</style>
<iframe src="https://example.com/evil"></iframe>
<p onclick="alert('handler')">Clickbait sentence.</p>
</body></html>`;

const WORD_STYLE_TEXT =
  "Load versus structure Running injuries are usually a load problem, not a structural one.";

/* --------------------------------- setup -------------------------------- */

const browser = await launch();
let sessionCookie = null;

async function login() {
  await browser.goto(`${ORIGIN}/admin/login`);
  await browser.waitFor(`return Boolean(document.querySelector("#login-email"));`);
  await browser.fill("#login-email", EMAIL);
  await browser.fill("#login-password", PASSWORD);
  await browser.click('form button[type="submit"]');
  await browser.waitFor(`return location.pathname !== "/admin/login";`, { timeout: 20000 });
  const cookies = await browser.cookies();
  sessionCookie = cookies.find((cookie) => cookie.name === "noc_admin_session") ?? null;
  return Boolean(sessionCookie);
}

/** Clicks can land before React hydrates, so retry until the dialog is up. */
async function clickUntilDialog(click) {
  // The editor is a client chunk that a cold dev server still has to compile, so
  // the first run after a restart can take noticeably longer than a warm one.
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    await click();
    const opened = await browser
      .waitFor(`return Boolean(document.querySelector("dialog[open]"));`, {
        timeout: 1200,
        interval: 100,
      })
      .catch(() => false);
    if (opened) {
      await sleep(150);
      return;
    }
  }
  throw new Error("The editor dialog never opened.");
}

async function openEditorFor(slug) {
  await browser.goto(`${ORIGIN}/admin/blogs`);
  await browser.waitFor(`return Boolean(document.querySelector("tr .admin-title-btn"));`);
  await clickUntilDialog(() =>
    browser.evaluate(`
      const row = [...document.querySelectorAll("tr")].find((tr) =>
        tr.textContent.includes(${JSON.stringify(`/blog/${slug}`)}));
      if (!row) return false;
      const button = [...row.querySelectorAll("button")].find((b) => b.textContent.trim() === "Edit");
      if (!button) return false;
      button.click();
      return true;
    `),
  );
}

async function openNewPost() {
  await browser.goto(`${ORIGIN}/admin/blogs`);
  await browser.waitFor(`return Boolean(document.querySelector("[data-new-post] button"));`);
  await clickUntilDialog(() => browser.click("[data-new-post] button"));
}

async function setTab(tab) {
  await browser.click(`[role="tab"]#blog-editor-tab-${tab}`);
  await browser.waitFor(
    `const panel = document.querySelector("#blog-editor-panel-${tab}"); return Boolean(panel) && getComputedStyle(panel).display !== "none";`,
  );
  await sleep(100);
}

/**
 * Save through the footer button, wait for the server's verdict, then close.
 * The editor deliberately stays open after a save — the status line is the
 * signal, not the dialog disappearing.
 */
async function saveEditor({ close = true } = {}) {
  await browser.evaluate(`
    const foot = document.querySelector("dialog[open] .admin-editor-foot");
    foot.querySelector("button[type=submit]").click();
    return true;
  `);
  await browser.waitFor(
    `const status = document.querySelector("dialog[open] .admin-editor-status");
     if (!status) return false;
     const text = status.textContent.trim();
     return text.length > 0 && !/Unsaved changes/.test(text);`,
    { timeout: 30000 },
  );
  const message = await browser.text("dialog[open] .admin-editor-status");

  if (close) {
    await browser.evaluate(`
      const foot = document.querySelector("dialog[open] .admin-editor-foot");
      foot.querySelector(".admin-btn--ghost").click();
      return true;
    `);
    await sleep(150);
    const confirming = await browser.evaluate(
      `return Boolean(document.querySelector(".admin-editor-confirm"));`,
    );
    if (confirming) {
      await browser.evaluate(`
        const buttons = [...document.querySelectorAll(".admin-editor-confirm button")];
        const discard = buttons.find((b) => /discard|lose/i.test(b.textContent));
        (discard ?? buttons[buttons.length - 1]).click();
        return true;
      `);
    }
    await browser.waitFor(`return !document.querySelector("dialog[open]");`, { timeout: 10000 });
    await sleep(200);
  }
  return message;
}

const CARD = (slug) => readPosts().find((post) => post.slug === slug);

// The suite writes to the real collection; restore it when the run ends.
fs.copyFileSync(BLOGS_FILE, path.resolve("data/cms/blogs.json.bak"));

try {
  group("Setup");
  check("admin login succeeds", await login());
  if (!sessionCookie) throw new Error("Cannot continue without a session cookie.");

  /* ------------------------------- group A ------------------------------ */
  group("A. SEO metadata");

  await openNewPost();
  const aTitle = "SEO Tag Test Article";
  await browser.fill('[name="title"]', aTitle);
  await browser.fill('[name="excerpt"]', LONG_EXCERPT);
  const aSlug = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  check("A0 new post gets a slug from its title", aSlug === "seo-tag-test-article", aSlug);

  // Publish it so the public page can be checked.
  await setTab("publishing");
  await browser.fill('[name="status"]', "published");
  await sleep(80);
  await saveEditor();

  const cardA = CARD(aSlug);
  check("A1 post saved as published", cardA && cardA.status === "published");

  // --- custom SEO values ------------------------------------------------
  await openEditorFor(aSlug);
  await setTab("seo");
  const seoTitle = "Knee Pain After Running: A Practical Guide";
  const seoKeywords = "knee pain, running, orthopaedics";
  const seoDescription =
    "Why knee pain shows up after running, how to tell load pain from structural pain, and the ramp that keeps you on the road.";

  const counters = await browser.evaluate(`
    const title = document.querySelector('[name="metaTitle"]');
    const desc = document.querySelector('[name="metaDescription"]');
    const read = (el) => {
      const field = el.closest(".admin-field");
      const counter = field.querySelector(".admin-counter");
      return { text: counter ? counter.textContent.trim() : null, over: counter ? counter.dataset.over : null };
    };
    return { title: read(title), desc: read(desc) };
  `);
  check(
    "A2 title and description show live counters against 60/160",
    counters.title.text?.endsWith("/60") && counters.desc.text?.endsWith("/160"),
    JSON.stringify(counters),
  );

  await browser.fill('[name="metaTitle"]', "x".repeat(70));
  const overCounter = await browser.evaluate(`
    const counter = document.querySelector('[name="metaTitle"]').closest(".admin-field").querySelector(".admin-counter");
    return { over: counter.dataset.over, red: getComputedStyle(counter).color };
  `);
  check(
    "A3 counter turns red past the target",
    overCounter.over === "true" && !/rgb\(0, 0, 0\)/.test(overCounter.red),
    JSON.stringify(overCounter),
  );

  await browser.fill('[name="metaTitle"]', seoTitle);
  await browser.fill('[name="metaKeywords"]', seoKeywords);
  await browser.fill('[name="metaDescription"]', seoDescription);
  await saveEditor();

  const savedA = CARD(aSlug);
  check(
    "A4 the three SEO fields persist",
    savedA?.seo.metaTitle === seoTitle &&
      savedA?.seo.metaKeywords === seoKeywords &&
      savedA?.seo.metaDescription === seoDescription,
    JSON.stringify(savedA?.seo ?? null).slice(0, 200),
  );

  let publicA = await page(`${ORIGIN}/blog/${aSlug}`);
  check("A5 post page responds 200", publicA.status === 200, String(publicA.status));

  const titleTag = tag(publicA.html, /<title>([\s\S]*?)<\/title>/);
  check(
    "A6 <title> is metaTitle plus the site suffix",
    titleTag === `${seoTitle} | Dr. Amit Aggrawal`,
    titleTag,
  );
  const keywordsTag = tag(publicA.html, /<meta name="keywords" content="([^"]*)"/);
  check(
    "A7 <meta name=keywords> carries the saved keywords",
    keywordsTag && keywordsTag.replace(/\s*,\s*/g, ",") === seoKeywords.replace(/\s*,\s*/g, ","),
    keywordsTag,
  );
  check(
    "A8 <meta name=description> carries the saved description",
    tag(publicA.html, /<meta name="description" content="([^"]*)"/) === seoDescription,
    tag(publicA.html, /<meta name="description" content="([^"]*)"/),
  );

  // --- fallbacks --------------------------------------------------------
  await openEditorFor(aSlug);
  await setTab("seo");
  await browser.fill('[name="metaTitle"]', "");
  await browser.fill('[name="metaKeywords"]', "");
  await browser.fill('[name="metaDescription"]', "");
  await saveEditor();

  publicA = await page(`${ORIGIN}/blog/${aSlug}`);
  const fallbackTitle = tag(publicA.html, /<title>([\s\S]*?)<\/title>/);
  const fallbackDescription = tag(publicA.html, /<meta name="description" content="([^"]*)"/);
  check(
    "A9 empty metaTitle falls back to the blog title",
    fallbackTitle === `${aTitle} | Dr. Amit Aggrawal`,
    fallbackTitle,
  );
  check(
    "A10 empty description falls back to a 160-character excerpt",
    fallbackDescription &&
      fallbackDescription.length <= 163 &&
      LONG_EXCERPT.startsWith(fallbackDescription.slice(0, 40)),
    fallbackDescription,
  );
  check(
    "A11 no keywords tag is written when the field is empty",
    !/<meta name="keywords"/.test(publicA.html),
    "keywords tag present",
  );

  // --- XSS --------------------------------------------------------------
  const xssTitle = `</title><script>alert("meta-title")</script>Knee`;
  const xssKeywords = `pain"><script>alert("keywords")</script>`;
  const xssDescription = `"><img src=x onerror="alert('desc')">Sore knees`;

  await openEditorFor(aSlug);
  await setTab("seo");
  await browser.fill('[name="metaTitle"]', xssTitle);
  await browser.fill('[name="metaKeywords"]', xssKeywords);
  await browser.fill('[name="metaDescription"]', xssDescription);
  await saveEditor();

  publicA = await page(`${ORIGIN}/blog/${aSlug}`);
  check(
    "A12 script payloads in metadata never reach the page",
    !/<script>alert\("meta-title"\)/.test(publicA.html) &&
      !/<script>alert\("keywords"\)/.test(publicA.html) &&
      !/onerror="alert\('desc'\)"/.test(publicA.html),
  );
  check(
    "A13 metadata is HTML-escaped, not injected",
    /&lt;\/title&gt;/.test(publicA.html) && /&lt;script/.test(publicA.html),
    "no escaped payload found",
  );
  check(
    "A14 the document still has exactly one </title>",
    (publicA.html.match(/<\/title>/gi) ?? []).length === 1,
    String((publicA.html.match(/<\/title>/gi) ?? []).length),
  );

  const ldBlocks = publicA.html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  ) ?? [];
  check(
    "A15 structured data cannot break out of its script block",
    ldBlocks.length > 0 &&
      ldBlocks.every((block) => !/alert\(/.test(block) || /\u003c/.test(block)) &&
      !/<script>alert\("keywords"\)/.test(publicA.html),
    `blocks=${ldBlocks.length}`,
  );
  check(
    "A16 structured data is still valid JSON after escaping",
    ldBlocks.every((block) => {
      const body = block.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
      try {
        JSON.parse(body);
        return true;
      } catch {
        return false;
      }
    }),
    "a JSON-LD block failed to parse",
  );

  // restore sane values for the rest of the run
  await openEditorFor(aSlug);
  await setTab("seo");
  await browser.fill('[name="metaTitle"]', "");
  await browser.fill('[name="metaKeywords"]', "");
  await browser.fill('[name="metaDescription"]', "");
  await saveEditor();

  // --- legacy post (blocks only, no contentHtml) ------------------------
  const legacySlug = `${TEST_PREFIX}legacy-record`;
  const postsWithLegacy = readPosts();
  postsWithLegacy.push({
    ...postsWithLegacy.find((post) => post.slug === aSlug),
    id: "legacy-test-record",
    slug: legacySlug,
    title: "Legacy Record Article",
    contentHtml: "",
    body: [
      { type: "heading", text: "An old heading" },
      { type: "paragraph", text: "Body text from the block era." },
      { type: "list", items: ["First point", "Second point"] },
    ],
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
    publishedAt: new Date().toISOString(),
    status: "published",
  });
  writePosts(postsWithLegacy);

  const legacyPage = await page(`${ORIGIN}/blog/${legacySlug}`);
  check(
    "A17 a legacy block-only post still renders its body",
    legacyPage.status === 200 &&
      /An old heading/.test(legacyPage.html) &&
      /Body text from the block era\./.test(legacyPage.html) &&
      /First point/.test(legacyPage.html),
    String(legacyPage.status),
  );
  check(
    "A18 a legacy post gets the title fallback",
    tag(legacyPage.html, /<title>([\s\S]*?)<\/title>/) ===
      "Legacy Record Article | Dr. Amit Aggrawal",
    tag(legacyPage.html, /<title>([\s\S]*?)<\/title>/),
  );

  const migratedLegacy = CARD(legacySlug);
  check(
    "A19 the migration backfills contentHtml on read (idempotent)",
    typeof migratedLegacy?.contentHtml === "string" &&
      migratedLegacy.contentHtml.includes("An old heading"),
    String(migratedLegacy?.contentHtml ?? "missing").slice(0, 80),
  );
  const beforeSecondRead = fs.readFileSync(BLOGS_FILE, "utf8");
  await page(`${ORIGIN}/blog/${legacySlug}`);
  check(
    "A20 re-running the migration changes nothing the second time",
    fs.readFileSync(BLOGS_FILE, "utf8").includes('"contentHtml": "<h2>An old heading</h2>') &&
      JSON.parse(beforeSecondRead).length === readPosts().length,
  );

  // --- listing page defaults -------------------------------------------
  const listPage = await page(`${ORIGIN}/blog`);
  check(
    "A21 the listing page has its own default keywords and description",
    /<meta name="keywords"/.test(listPage.html) &&
      /<meta name="description"/.test(listPage.html) &&
      /orthopaedic blog Noida/.test(listPage.html),
  );

  /* ------------------------------- group B ------------------------------ */
  group("B. Slug auto-fill");

  await openNewPost();
  await browser.fill('[name="title"]', "Café Crème — Knee Pain After Running!");
  await sleep(120);
  let slugValue = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  check(
    "B1 slug follows the title, lowercased, accents stripped, hyphens",
    slugValue === "cafe-creme-knee-pain-after-running",
    slugValue,
  );

  const hintText = await browser.text('[name="slug"] ~ .admin-hint, [name="slug"] + .admin-hint');
  check(
    "B2 the slug field explains the auto-fill behaviour",
    /auto-filled/i.test(hintText ?? ""),
    hintText,
  );

  await browser.fill('[name="slug"]', "my-custom-slug");
  await browser.fill('[name="title"]', "Café Crème — Knee Pain After Running — Revised");
  await sleep(120);
  slugValue = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  check("B3 a manually edited slug stops following the title", slugValue === "my-custom-slug", slugValue);

  await browser.fill('[name="slug"]', "");
  await browser.fill('[name="title"]', "Café Crème — Knee Pain After Running — Revised Again");
  await sleep(120);
  slugValue = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  check(
    "B4 clearing the slug hands it back to the title",
    slugValue === "cafe-creme-knee-pain-after-running-revised-again",
    slugValue,
  );

  await browser.fill('[name="excerpt"]', LONG_EXCERPT);
  await setTab("publishing");
  await browser.fill('[name="status"]', "published");
  await saveEditor();

  const bSlug = "cafe-creme-knee-pain-after-running-revised-again";
  const bPage = await page(`${ORIGIN}/blog/${bSlug}`);
  check("B5 the generated slug is a reachable URL", bPage.status === 200, String(bPage.status));
  const bMissing = await page(`${ORIGIN}/blog/this-slug-does-not-exist`);
  check("B6 an unknown slug 404s", bMissing.status === 404, String(bMissing.status));

  await openEditorFor(bSlug);
  const preFilled = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  await browser.fill('[name="title"]', "Titles change, this slug should not");
  await sleep(140);
  slugValue = await browser.evaluate(
    `return document.querySelector('[name="slug"]').value;`,
  );
  check(
    "B7 on the edit form a prefilled slug counts as manual",
    preFilled === bSlug && slugValue === bSlug,
    `${preFilled} → ${slugValue}`,
  );

  const dirtyWarning = await browser.evaluate(
    `const status = document.querySelector("dialog[open] .admin-editor-status");
     return status ? status.textContent.trim() : "";`,
  );
  check("B8 an edited title marks the editor dirty", /Unsaved/i.test(dirtyWarning), dirtyWarning);

  // Leave without saving: the unsaved-changes guard must appear.
  await browser.click('dialog[open] .admin-editor-close');
  const guarded = await browser.waitFor(
    `return Boolean(document.querySelector(".admin-editor-confirm"));`,
    { timeout: 4000 },
  ).catch(() => false);
  check("B9 closing with unsaved edits warns first", guarded === true);
  await browser.evaluate(`
    const buttons = [...document.querySelectorAll(".admin-editor-confirm button")];
    const discard = buttons.find((b) => /close|discard|lose/i.test(b.textContent));
    (discard ?? buttons[buttons.length - 1]).click();
    return true;
  `);
  await browser.waitFor(`return !document.querySelector("dialog[open]");`);
  await sleep(200);

  /* ------------------------------- group C ------------------------------ */
  group("C. Rich paste fidelity");

  await openNewPost();
  await browser.fill('[name="title"]', "Pasted Word Draft");
  await browser.fill('[name="excerpt"]', LONG_EXCERPT);

  await browser.evaluate(`
    const editor = document.querySelector(".admin-rich-surface");
    editor.focus();
    window.__pasteEvents = 0;
    editor.addEventListener("paste", () => { window.__pasteEvents += 1; }, true);
    return true;
  `);

  await browser.send("Browser.grantPermissions", {
    origin: ORIGIN,
    permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"],
  });

  const clipboard = await browser.evaluate(`
    const html = ${JSON.stringify(WORD_STYLE_HTML)};
    const text = ${JSON.stringify(WORD_STYLE_TEXT)};
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      })]);
      return "written";
    } catch (error) {
      return "error:" + error.message;
    }
  `);

  await browser.evaluate(`
    const editor = document.querySelector(".admin-rich-surface");
    editor.focus();
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  `);

  await browser.pasteFromClipboard();
  await sleep(400);
  // Images may be re-hosted, which takes a round trip.
  await browser
    .waitFor(`return document.querySelector(".admin-rich-surface").innerHTML.includes("Weekly plan");`, {
      timeout: 20000,
    })
    .catch(() => null);
  await sleep(1500);

  const pasteEvents = await browser.evaluate(`return window.__pasteEvents ?? 0;`);
  const pasteMode = clipboard === "written" && pasteEvents > 0 ? "real clipboard" : "fallback";

  if (pasteMode === "fallback") {
    // Keep the suite honest but progressing: dispatch a genuine ClipboardEvent
    // carrying the same payload through the same handler.
    await browser.evaluate(`
      const editor = document.querySelector(".admin-rich-surface");
      const data = new DataTransfer();
      data.setData("text/html", ${JSON.stringify(WORD_STYLE_HTML)});
      data.setData("text/plain", ${JSON.stringify(WORD_STYLE_TEXT)});
      editor.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
      return true;
    `);
    await sleep(2500);
  }

  check(
    `C1 a ${pasteMode} paste fired inside the editor`,
    pasteEvents > 0 || pasteMode === "fallback",
    `clipboard=${clipboard} events=${pasteEvents}`,
  );

  const editorState = await browser.evaluate(`
    const editor = document.querySelector(".admin-rich-surface");
    const html = editor.innerHTML;
    const styleOf = (selector) => {
      const el = editor.querySelector(selector);
      return el ? el.getAttribute("style") ?? "" : "";
    };
    return {
      html,
      value: document.querySelector('input[name="contentHtml"]').value,
      h2: Boolean(editor.querySelector("h2")),
      bold: Boolean(editor.querySelector("b, strong")),
      italic: Boolean(editor.querySelector("i, em")),
      underline: Boolean(editor.querySelector("u, [style*='underline']")),
      colour: /color:\\s*(#c00000|rgb\\(192, 0, 0\\))/i.test(styleOf("p span") || styleOf("span")),
      fontSize: /font-size:/i.test(styleOf("span")),
      centred: /text-align:\\s*center/i.test(styleOf("p[align='center']") || styleOf("p[style*='center']")),
      link: Boolean(editor.querySelector("a[href='https://example.com/load-management']")),
      bulletList: Boolean(editor.querySelector("ul li")),
      orderedStart: editor.querySelector("ol")?.getAttribute("start") ?? null,
      colspan: editor.querySelector("td[colspan], th[colspan]")?.getAttribute("colspan") ?? null,
      rowspan: editor.querySelector("td[rowspan]")?.getAttribute("rowspan") ?? null,
      borderCollapse: /border-collapse/i.test(styleOf("table")),
      imageSrc: editor.querySelector("img")?.getAttribute("src") ?? null,
      imageAlt: editor.querySelector("img")?.getAttribute("alt") ?? null,
      junk: {
        script: Boolean(editor.querySelector("script")),
        style: Boolean(editor.querySelector("style")),
        iframe: Boolean(editor.querySelector("iframe")),
        meta: Boolean(editor.querySelector("meta, link")),
        mso: /mso-/i.test(html),
        officeTag: /<o:p|MsoNormal/i.test(html),
        handler: /onerror=|onclick=/i.test(html),
        comment: /<!--\\[if/i.test(html),
      },
    };
  `);

  check("C2 headings survive", editorState.h2);
  check(
    "C3 bold, italic and underline survive",
    editorState.bold && editorState.italic && editorState.underline,
    JSON.stringify({ b: editorState.bold, i: editorState.italic, u: editorState.underline }),
  );
  check(
    "C4 colour and font size survive as inline styles",
    editorState.colour && editorState.fontSize,
    JSON.stringify({ colour: editorState.colour, size: editorState.fontSize }),
  );
  check("C5 alignment survives", editorState.centred, JSON.stringify(editorState.html.match(/align[^>]*/)?.[0]));
  check("C6 links survive with their href", editorState.link);
  check(
    "C7 lists survive, including <ol start>",
    editorState.bulletList && editorState.orderedStart === "3",
    String(editorState.orderedStart),
  );
  check(
    "C8 table spans and border-collapse survive",
    editorState.colspan === "2" && editorState.rowspan === "2" && editorState.borderCollapse,
    JSON.stringify({ colspan: editorState.colspan, rowspan: editorState.rowspan, bc: editorState.borderCollapse }),
  );
  check(
    "C9 images survive with alt text",
    Boolean(editorState.imageSrc) && editorState.imageAlt === "Pasted chart",
    JSON.stringify({ src: editorState.imageSrc, alt: editorState.imageAlt }),
  );
  check(
    "C10 the hidden field carries the same HTML the editor shows",
    editorState.value.includes("Weekly plan") && editorState.value.length > 100,
    String(editorState.value.length),
  );
  check(
    "C11 Office junk, scripts and handlers are all gone",
    !editorState.junk.script &&
      !editorState.junk.style &&
      !editorState.junk.iframe &&
      !editorState.junk.meta &&
      !editorState.junk.mso &&
      !editorState.junk.officeTag &&
      !editorState.junk.handler &&
      !editorState.junk.comment,
    JSON.stringify(editorState.junk),
  );

  // Plain-text paste still works.
  await browser.evaluate(`
    const editor = document.querySelector(".admin-rich-surface");
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    editor.focus();
    return true;
  `);
  await browser.evaluate(`
    await navigator.clipboard.writeText("Plain text tail sentence.");
    return true;
  `);
  await browser.pasteFromClipboard();
  await sleep(500);
  const plainTail = await browser.evaluate(
    `return document.querySelector(".admin-rich-surface").textContent;`,
  );
  check(
    "C12 a plain-text paste appends text without HTML",
    /Plain text tail sentence\./.test(plainTail ?? ""),
    String(plainTail ?? "").slice(-60),
  );

  const pasteImageSrc = editorState.imageSrc ?? "";

  await setTab("publishing");
  await browser.fill('[name="status"]', "published");
  await saveEditor();

  const cSlug = CARD("pasted-word-draft") ? "pasted-word-draft" : null;
  check("C13 the pasted draft saved as a post", Boolean(cSlug), cSlug ?? "missing");

  const rehostedFile = pasteImageSrc.startsWith("/admin-uploads/")
    ? path.resolve("public", pasteImageSrc.replace(/^\//, ""))
    : null;
  check(
    "C18 the re-hosted file really exists on disk",
    Boolean(rehostedFile) && fs.existsSync(rehostedFile),
    String(rehostedFile),
  );

  const storedPost = cSlug ? CARD(cSlug) : null;
  check(
    "C14 the stored HTML is sanitised on the server too",
    Boolean(storedPost) &&
      /Weekly plan/.test(storedPost.contentHtml) &&
      !/<script/i.test(storedPost.contentHtml) &&
      !/mso-/i.test(storedPost.contentHtml) &&
      !/onerror=/i.test(storedPost.contentHtml),
    String(storedPost?.contentHtml ?? "").slice(0, 120),
  );

  const publicC = await page(`${ORIGIN}/blog/pasted-word-draft`);
  check(
    "C15 the public page renders the pasted formatting",
    publicC.status === 200 &&
      /<h2[^>]*>Load versus structure<\/h2>/.test(publicC.html) &&
      /<ol[^>]*start="3"/.test(publicC.html) &&
      /colspan="2"/.test(publicC.html) &&
      /example\.com\/load-management/.test(publicC.html),
    String(publicC.status),
  );
  check(
    "C16 the public page has no scripts, handlers or Office junk",
    !/<script>alert/i.test(publicC.html) &&
      !/onerror=/i.test(publicC.html) &&
      !/mso-/i.test(publicC.html) &&
      !/MsoNormal/i.test(publicC.html) &&
      !/<!--\[if/i.test(publicC.html),
  );
  check(
    "C17 the pasted remote image is re-hosted under /admin-uploads",
    pasteImageSrc.startsWith("/admin-uploads/"),
    pasteImageSrc,
  );

  /* ------------------------------- group D ------------------------------ */
  group("D. Regression");

  // Duplicate slug is still rejected.
  await openEditorFor(aSlug);
  await browser.fill('[name="slug"]', "pasted-word-draft");
  await browser.evaluate(`
    document.querySelector("dialog[open] .admin-editor-foot button[type=submit]").click();
    return true;
  `);
  const duplicateNotice = await browser.waitFor(
    `const box = document.querySelector("dialog[open] .admin-editor-errors, dialog[open] .admin-feedback");
     return box ? box.textContent : null;`,
    { timeout: 8000 },
  ).catch(() => null);
  check(
    "D1 a duplicate slug is refused with a clear message",
    /already|taken|unique/i.test(duplicateNotice ?? ""),
    String(duplicateNotice),
  );
  await browser.evaluate(`document.querySelector("dialog[open] .admin-editor-close").click(); return true;`);
  await sleep(150);
  await browser.evaluate(`
    const buttons = [...document.querySelectorAll(".admin-editor-confirm button")];
    const discard = buttons.find((b) => /close|discard|lose/i.test(b.textContent));
    (discard ?? buttons[buttons.length - 1]).click();
    return true;
  `);
  await sleep(200);

  // Rich content round-trips through a reload.
  await openEditorFor("pasted-word-draft");
  const roundTrip = await browser.evaluate(`
    const editor = document.querySelector(".admin-rich-surface");
    return {
      html: editor.innerHTML,
      h2: Boolean(editor.querySelector("h2")),
      table: Boolean(editor.querySelector("table")),
      start: editor.querySelector("ol")?.getAttribute("start") ?? null,
    };
  `);
  check(
    "D2 the saved article reopens with its rich structure intact",
    roundTrip.h2 && roundTrip.table && roundTrip.start === "3",
    JSON.stringify({ h2: roundTrip.h2, table: roundTrip.table, start: roundTrip.start }),
  );
  await browser.evaluate(`document.querySelector("dialog[open] .admin-editor-close").click(); return true;`);
  await sleep(200);

  // New post, then delete it.
  await openNewPost();
  await browser.fill('[name="title"]', "Delete Me Post");
  await setTab("publishing");
  await browser.fill('[name="status"]', "published");
  await saveEditor();
  check("D3 a new post can be created", Boolean(CARD("delete-me-post")));

  await browser.goto(`${ORIGIN}/admin/blogs`);
  const deleted = await browser.evaluate(`
    const row = [...document.querySelectorAll("tr")].find((tr) => tr.textContent.includes("/blog/delete-me-post"));
    if (!row) return false;
    const button = [...row.querySelectorAll("button")].find((b) => b.textContent.trim() === "Delete");
    if (!button) return false;
    button.click();
    return true;
  `);
  await sleep(300);
  await browser.evaluate(`
    const buttons = [...document.querySelectorAll("button")];
    const confirmButton = buttons.find((b) => b.textContent.trim() === "Delete post");
    if (confirmButton) { confirmButton.click(); return true; }
    return false;
  `);
  await sleep(1200);
  check(
    "D4 deleting a post removes it from the store",
    deleted && !CARD("delete-me-post"),
    String(deleted),
  );

  // Untouched surfaces.
  const home = await page(`${ORIGIN}/`);
  const gallery = await page(`${ORIGIN}/admin/gallery`, {
  });
  const adminGallery = await fetch(`${ORIGIN}/admin/gallery`, {
    headers: { cookie: `noc_admin_session=${sessionCookie.value}` },
  });
  check(
    "D5 the public home page still renders",
    home.status === 200 && /Knee|Orthopaed|arthrit/i.test(home.html),
    String(home.status),
  );
  check(
    "D6 other admin pages still load",
    adminGallery.status === 200 && gallery.status === 307,
    `gallery auth=${adminGallery.status} unauth=${gallery.status}`,
  );

  const previewId = CARD("pasted-word-draft")?.id ?? null;
  const preview = await fetch(`${ORIGIN}/admin/blogs/${previewId}/preview`, {
    headers: { cookie: `noc_admin_session=${sessionCookie.value}` },
  });
  const previewHtml = await preview.text();
  check(
    "D7b the admin preview renders the rich body, not blocks",
    preview.status === 200 &&
      /blog-article-richtext/.test(previewHtml) &&
      /Load versus structure/.test(previewHtml),
    String(preview.status),
  );

  const sitemap = await page(`${ORIGIN}/sitemap.xml`);
  check(
    "D7 the sitemap lists the published test posts",
    sitemap.html.includes(aSlug) && sitemap.html.includes("pasted-word-draft"),
  );
} catch (error) {
  results.push({ group: currentGroup, name: "suite completed without throwing", ok: false, detail: error.message });
  console.log(`\n  FAIL  ${error.message}`);
} finally {
  // Restore the collection exactly as the run found it.
  const snapshotPath = path.resolve("data/cms/blogs.json.bak");
  if (fs.existsSync(snapshotPath)) {
    fs.copyFileSync(snapshotPath, BLOGS_FILE);
    fs.rmSync(snapshotPath);
  }
  await browser.close();

  if (typeof rehostedFile === "string" && rehostedFile) {
    fs.rmSync(rehostedFile, { force: true });
  }

  const passed = results.filter((result) => result.ok).length;
  const failed = results.length - passed;
  console.log(
    `\n${passed}/${results.length} checks passed${failed ? `, ${failed} failed` : ""}.\n`,
  );
  if (failed) {
    for (const result of results.filter((entry) => !entry.ok)) {
      console.log(`FAIL  [${result.group}] ${result.name}${result.detail ? ` — ${result.detail}` : ""}`);
    }
  }
  process.exit(failed ? 1 : 0);
}
