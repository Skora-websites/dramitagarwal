/**
 * End-to-end check of the admin panel against a running dev server.
 *
 *   node tests/admin-panel/run.mjs
 *
 * It signs in with the real form, opens every editor, saves settings and a
 * testimonial, proves each change reaches the public site, then removes the test
 * testimonial again. Screenshots land in the OS temp folder.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// The run edits real records. Keep the files as they were and put them back
// when it ends, pass or fail, so a broken assertion cannot leave test copy live.
const DATA = path.join(process.cwd(), "data", "cms");
const SNAPSHOT = ["services.json", "settings.json", "testimonials.json", "videos.json"].map(
  (name) => ({
    file: path.join(DATA, name),
    text: fs.existsSync(path.join(DATA, name))
      ? fs.readFileSync(path.join(DATA, name), "utf8")
      : null,
  }),
);

import { launch } from "../blog/cdp.mjs";

const BASE = process.env.ADMIN_TEST_URL ?? "http://127.0.0.1:3124";
const EMAIL = process.env.ADMIN_TEST_EMAIL ?? "admin@noidaorthopedicclinic.com";
const PASSWORD = process.env.ADMIN_TEST_PASSWORD ?? "";
if (!PASSWORD) {
  console.error("Set ADMIN_TEST_PASSWORD to the current admin password.");
  process.exit(1);
}

const shots = fs.mkdtempSync(path.join(os.tmpdir(), "admin-shots-"));
const results = [];
const ok = (name) => results.push({ name, pass: true });
const fail = (name, detail) => results.push({ name, pass: false, detail });

async function shot(api, name) {
  const { data } = await api.send("Page.captureScreenshot", { format: "png" }, api.sessionId);
  const file = path.join(shots, `${name}.png`);
  fs.writeFileSync(file, Buffer.from(data, "base64"));
  return file;
}

async function main() {
  const api = await launch({ port: 9444 });

  try {
    /* ------------------------------- login ------------------------------- */
    await api.goto(`${BASE}/admin/login`);
    await api.waitFor(`return Boolean(document.querySelector("#login-email"));`, {
      timeout: 20000,
    });
    await api.fill("#login-email", EMAIL);
    await api.fill("#login-password", PASSWORD);
    await api.click('form button[type="submit"]');
    await api.waitFor(`return location.pathname === "/admin";`, { timeout: 20000 });
    ok("sign in");

    /* ------------------------------ services ----------------------------- */
    await api.goto(`${BASE}/admin/services`);
    const serviceCount = await api.evaluate(`
      return [...document.querySelectorAll(".admin-record-title")]
        .map((el) => el.textContent.trim()).filter((t) => t !== "Add a service").length;
    `);
    if (serviceCount < 3) throw new Error(`services page showed ${serviceCount} records`);
    await shot(api, "services");
    ok(`services page (${serviceCount} records)`);

    // Save one service and prove the edit reaches the home page.
    await api.evaluate(`
      const el = document.querySelector('[name="blurb"]');
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")
        .set.call(el, "QA service blurb from the admin check.");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector('[name="blurb"]').closest("form").querySelector('[name="image"]').value ||= "";
      [...document.querySelectorAll("button[type=submit]")]
        .find((b) => b.textContent.includes("Save service")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Service updated.");`, {
      timeout: 20000,
    });
    await api.goto(`${BASE}/`);
    await api.waitFor(
      `return document.body.textContent.includes("QA service blurb from the admin check.");`,
      { timeout: 20000 },
    );
    ok("service edit appears on the home page");


    /* ---------------------------- testimonials --------------------------- */
    await api.goto(`${BASE}/admin/testimonials`);
    const added = await api.evaluate(`
      const card = [...document.querySelectorAll(".admin-record")].find(
        (item) => item.querySelector(".admin-record-title")?.textContent.trim() === "Add a testimonial",
      );
      if (!card) return false;
      const form = card.querySelector("form");
      const set = (name, value) => {
        const el = form.querySelector('[name="' + name + '"]');
        if (!el) return;
        const proto = el.tagName === "TEXTAREA"
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set("name", "QA Test Patient");
      set("quote", "Testimonial written by the admin panel check. Remove me.");
      set("date", "today");
      form.requestSubmit();
      return true;
    `);
    if (!added) throw new Error("add-testimonial form not found");
    await api.waitFor(`return document.body.textContent.includes("Testimonial added.");`, {
      timeout: 20000,
    });
    ok("testimonial saved");

    await api.goto(`${BASE}/`);
    const onSite = await api.waitFor(
      `return document.body.textContent.includes("QA Test Patient");`,
      { timeout: 20000 },
    );
    if (!onSite) throw new Error("new testimonial did not reach the home page");
    ok("testimonial appears on the home page");

    /* ------------------------------- videos ------------------------------ */
    await api.goto(`${BASE}/admin/videos`);
    const videoCount = await api.evaluate(`
      return [...document.querySelectorAll(".admin-record-title")]
        .map((el) => el.textContent.trim()).filter((t) => t !== "Add a video").length;
    `);
    if (videoCount < 3) throw new Error(`videos page showed ${videoCount} records`);
    ok(`videos page (${videoCount} records)`);

    const originalTag = await api.evaluate(`return document.querySelector('[name="tag"]').value;`);
    await api.fill('[name="tag"]', "QA Tag");
    await api.evaluate(`
      [...document.querySelectorAll("button[type=submit]")]
        .find((b) => b.textContent.includes("Save video")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Video updated.");`, {
      timeout: 20000,
    });
    await api.fill('[name="tag"]', originalTag);
    await api.evaluate(`
      [...document.querySelectorAll("button[type=submit]")]
        .find((b) => b.textContent.includes("Save video")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Video updated.");`, {
      timeout: 20000,
    });
    ok("video saved");

    /* ------------------------------ settings ----------------------------- */
    await api.goto(`${BASE}/admin/settings`);
    const sections = await api.evaluate(`
      const text = document.body.textContent;
      return {
        contact: text.includes("Contact details"),
        pageSeo: text.includes("Page SEO"),
        homeSeo: text.includes("Home page"),
        blogSeo: text.includes("Blog listing"),
        socials: text.includes("Social links"),
      };
    `);
    for (const [key, present] of Object.entries(sections)) {
      if (!present) throw new Error(`settings is missing ${key}`);
    }
    await shot(api, "settings");
    await api.evaluate(`
      document.querySelector(".admin-seo-group").scrollIntoView({ block: "start" });
      return true;
    `);
    await shot(api, "settings-page-seo");

    // Save without edits: proves the action accepts the new fields.
    await api.evaluate(`
      const button = [...document.querySelectorAll("button[type=submit]")]
        .find((el) => el.textContent.includes("Save settings"));
      button.click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Settings saved.");`, {
      timeout: 20000,
    });
    ok("settings saved (contact, socials, page SEO)");

    // The blog listing's title tag must come from that field, not a constant.
    const originalBlogTitle = await api.evaluate(
      `return document.querySelector('[name="blog-seo-title"]').value;`,
    );
    await api.fill('[name="blog-seo-title"]', "QA Blog Listing Title");
    await api.evaluate(`
      [...document.querySelectorAll("button[type=submit]")]
        .find((el) => el.textContent.includes("Save settings")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Settings saved.");`, {
      timeout: 20000,
    });
    await api.goto(`${BASE}/blog`);
    const edited = await api.evaluate(`return document.title.includes("QA Blog Listing Title");`);
    if (!edited) throw new Error("blog title did not follow the settings field");
    ok("blog listing title follows the CMS field");

    await api.goto(`${BASE}/admin/settings`);
    await api.fill('[name="blog-seo-title"]', originalBlogTitle);
    await api.evaluate(`
      [...document.querySelectorAll("button[type=submit]")]
        .find((el) => el.textContent.includes("Save settings")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("Settings saved.");`, {
      timeout: 20000,
    });
    ok("blog title restored");

    /* ------------------------------- account ----------------------------- */
    await api.goto(`${BASE}/admin/account`);
    const hasPasswordForm = await api.evaluate(
      `return Boolean(document.querySelector("#current-password") && document.querySelector("#new-password"));`,
    );
    if (!hasPasswordForm) throw new Error("change-password form missing");
    ok("change-password form present");

    /* ------------------------------- blog -------------------------------- */
    await api.goto(`${BASE}/blog`);
    const blogTitle = await api.evaluate(`return document.title;`);
    ok(`blog title reads "${blogTitle}"`);

    /* ------------------- clean up: delete the test review ----------------- */
    await api.goto(`${BASE}/admin/testimonials`);
    const removed = await api.evaluate(`
      const card = [...document.querySelectorAll(".admin-record")].find(
        (item) => item.querySelector(".admin-record-title")?.textContent.trim() === "QA Test Patient",
      );
      if (!card) return false;
      card.querySelector("button").click();
      return true;
    `);
    if (!removed) throw new Error("test testimonial not found for cleanup");
    await api.waitFor(
      `return Boolean(document.querySelector(".admin-dialog[open]"));`,
      { timeout: 5000 },
    );
    await api.evaluate(`
      const dialog = document.querySelector(".admin-dialog[open]");
      [...dialog.querySelectorAll("button")]
        .find((el) => el.textContent.includes("Delete testimonial")).click();
      return true;
    `);
    await api.waitFor(`return document.body.textContent.includes("deleted.");`, {
      timeout: 20000,
    });
    ok("testimonial deleted");
  } finally {
    await api.close();
    for (const entry of SNAPSHOT) {
      if (entry.text !== null) fs.writeFileSync(entry.file, entry.text, "utf8");
    }
  }

  const failed = results.filter((row) => !row.pass);
  for (const row of results) {
    console.log(`${row.pass ? "PASS" : "FAIL"}  ${row.name}${row.detail ? ` — ${row.detail}` : ""}`);
  }
  console.log(`\nScreenshots: ${shots}`);
  if (failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error("FAIL ", error.message);
  for (const row of results) console.log(`${row.pass ? "PASS" : "FAIL"}  ${row.name}`);
  process.exitCode = 1;
});
