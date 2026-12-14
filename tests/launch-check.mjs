/**
 * Launch checks that need a real browser: heading outline, image alt text,
 * empty links, and the appointment form's validation and WhatsApp hand-off.
 *
 *   node tests/launch-check.mjs [origin]
 */

import { launch } from "./blog/cdp.mjs";

const ORIGIN = process.argv[2] ?? "http://127.0.0.1:3124";
const api = await launch({ port: 9555 });

const audit = (path) =>
  api.evaluate(`
    const h1 = [...document.querySelectorAll("h1")].map((el) => el.textContent.trim());
    const imgs = [...document.querySelectorAll("img")].filter(
      (img) => !img.hasAttribute("alt"),
    );
    const links = [...document.querySelectorAll("a")].filter((a) => {
      const text = a.textContent.trim();
      const labelled = a.getAttribute("aria-label") || a.querySelector("img[alt]:not([alt=''])");
      return !text && !labelled;
    });
    const heads = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((el) =>
      el.tagName.toLowerCase(),
    );
    return {
      path: location.pathname,
      h1Count: h1.length,
      h1: h1[0] ?? null,
      imgsWithoutAlt: imgs.length,
      emptyLinks: links.map((a) => a.getAttribute("href")).slice(0, 5),
      skipsLevel: heads.some((tag, i) => {
        const level = Number(tag[1]);
        const previous = i ? Number(heads[i - 1][1]) : level;
        return level - previous > 1;
      }),
    };
  `);

try {
  for (const path of ["/", "/blog", "/privacy", "/terms", "/blog/does-not-exist"]) {
    await api.goto(`${ORIGIN}${path}`);
    console.log(await audit(path));
  }

  await api.goto(`${ORIGIN}/`);
  await api.evaluate(`
    window.__opened = [];
    window.open = (url) => { window.__opened.push(String(url)); return {}; };
    return true;
  `);
  // A cold dev server hydrates late; click until the dialog is really open.
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    await api.evaluate(`
      const trigger = [...document.querySelectorAll("button")].find((el) =>
        el.textContent.trim().startsWith("Book Appointment"),
      );
      if (trigger) trigger.click();
      return true;
    `);
    const open = await api
      .waitFor(`return Boolean(document.querySelector(".modal-form"));`, {
        timeout: 1000,
      })
      .catch(() => false);
    if (open) break;
    await new Promise((r) => setTimeout(r, 300));
  }

  // Empty submit must show the name and phone errors and move focus.
  await api.evaluate(`
    document.querySelector(".modal-form button[type=submit], .modal-form .btn--primary").click();
    return true;
  `);
  await new Promise((r) => setTimeout(r, 300));
  console.log(
    "empty submit:",
    await api.evaluate(`
      const errors = [...document.querySelectorAll(".modal-form [role=alert], .modal-form .error, .modal-form .modal-error")].map((el) => el.textContent.trim());
      return { errors, focus: document.activeElement?.id ?? null, opened: window.__opened.length };
    `),
  );

  await api.evaluate(`
    const set = (id, value) => {
      const input = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, "value").set;
      setter.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-patient-name", "  ");
    set("modal-phone", "abc");
    document.querySelector(".modal-form button[type=submit], .modal-form .btn--primary").click();
    return true;
  `);
  await new Promise((r) => setTimeout(r, 300));
  console.log(
    "invalid submit:",
    await api.evaluate(`
      return {
        errors: [...document.querySelectorAll(".modal-form [role=alert], .modal-form .error, .modal-form .modal-error")].map((el) => el.textContent.trim()),
        opened: window.__opened.length,
      };
    `),
  );

  await api.evaluate(`
    const set = (id, value) => {
      const input = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, "value").set;
      setter.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-patient-name", "Rahul Sharma");
    set("modal-phone", "+91 98765 43210");
    document.querySelector(".modal-form button[type=submit], .modal-form .btn--primary").click();
    return true;
  `);
  await new Promise((r) => setTimeout(r, 500));
  console.log(
    "valid submit:",
    await api.evaluate(`
      const url = window.__opened[0] ?? "";
      return {
        opens: window.__opened.length,
        scheme: url.slice(0, 30),
        hasName: url.includes("Rahul%20Sharma") || url.includes("Rahul+Sharma"),
        hasPhone: url.includes("98765"),
        dialogStillOpen: Boolean(document.querySelector(".modal-form")),
      };
    `),
  );
} finally {
  await api.close();
}
