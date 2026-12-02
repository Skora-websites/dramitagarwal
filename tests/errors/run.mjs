/**
 * Error-state suite.
 *
 * Every check drives the real interface in a real browser and asserts what the
 * user sees when something goes wrong: the booking overlay's field errors, the
 * sign-in failures, the admin forms' rejected saves, an expired session, the
 * 404s and the upload rejections.
 *
 * Run with a dev server on 127.0.0.1:3010:
 *   npm run test:errors
 */

import fs from "node:fs";

import { launch } from "../blog/cdp.mjs";

const ORIGIN = process.env.TEST_ORIGIN ?? "http://127.0.0.1:3010";
const EMAIL = process.env.TEST_ADMIN_EMAIL ?? "admin@noidaorthopedicclinic.com";

/* ------------------------------ credentials ------------------------------ */

function adminPassword() {
  if (process.env.TEST_ADMIN_PASSWORD) return process.env.TEST_ADMIN_PASSWORD;
  try {
    const line = fs
      .readFileSync(".env.local", "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith("ADMIN_PASSWORD="));
    return line ? line.slice("ADMIN_PASSWORD=".length).trim() : null;
  } catch {
    return null;
  }
}

const PASSWORD = adminPassword();

/* -------------------------------- reporter ------------------------------- */

const results = [];
let groupName = "";
const group = (name) => {
  groupName = name;
  console.log(`\n${name}`);
};
const check = (condition, name, detail) => {
  const ok = Boolean(condition);
  results.push({ group: groupName, name, ok, detail });
  console.log(
    `  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `
        → ${detail}`}`,
  );
  return ok;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* --------------------------------- driver -------------------------------- */

const browser = await launch({ port: 9351 });
const send = (method, params) => browser.send(method, params, browser.sessionId);
await send("Emulation.setDeviceMetricsOverride", {
  width: 1280,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});

const evaluate = (body) => browser.evaluate(body);
const goto = (path) => browser.goto(`${ORIGIN}${path}`);
const fill = (sel, value) => browser.fill(sel, value);

const visibleText = (selector) =>
  evaluate(`
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.height > 0 ? el.textContent.trim() : null;
  `);

/* ------------------------------ 1. booking ------------------------------- */

group("A. Appointment overlay");

await goto("/");
await sleep(1200);
await evaluate(`
  // Capture what would be handed to WhatsApp instead of opening a real tab.
  window.__opened = "not called";
  window.open = (url) => { window.__opened = url; return { closed: false }; };
  document.querySelector(".hero-book-btn").click();
  await new Promise((r) => setTimeout(r, 500));
  return 1;
`);

check(
  await evaluate(`return !!document.querySelector("[role='dialog'] .modal-form");`),
  "overlay opens with a form",
);

// Empty submit: both required fields complain, nothing opens, values stay put.
const emptySubmit = JSON.parse(
  await evaluate(`
    const form = document.querySelector(".modal-form");
    form.requestSubmit();
    await new Promise((r) => setTimeout(r, 300));
    return JSON.stringify({
      errors: [...document.querySelectorAll(".modal-field-error")].map((e) => e.textContent.trim()),
      invalid: [...document.querySelectorAll(".modal-form [aria-invalid='true']")].map((e) => e.id),
      focused: document.activeElement?.id,
      opened: window.__opened,
      stillOpen: !!document.querySelector("[role='dialog']"),
    });
  `),
);
check(emptySubmit.errors.length === 2, "empty submit shows two field errors", JSON.stringify(emptySubmit.errors));
check(
  emptySubmit.errors.some((e) => /patient's name/i.test(e)),
  "name error names the field and the fix",
  JSON.stringify(emptySubmit.errors),
);
check(
  emptySubmit.errors.some((e) => /mobile number/i.test(e)),
  "phone error explains what is needed",
  JSON.stringify(emptySubmit.errors),
);
check(emptySubmit.focused === "modal-patient-name", "focus moves to the first invalid field", emptySubmit.focused);
check(emptySubmit.invalid.includes("modal-patient-name"), "invalid field is exposed with aria-invalid");
check(emptySubmit.opened === "not called", "nothing is sent while the form is invalid", emptySubmit.opened);
check(emptySubmit.stillOpen, "the overlay stays open so the data is not lost");

// Corrected values clear their own error, and the message disappears.
const cleared = JSON.parse(
  await evaluate(`
    const set = (id, value) => {
      const el = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-patient-name", "Asha Verma");
    set("modal-phone", "98765");
    await new Promise((r) => setTimeout(r, 200));
    return JSON.stringify({
      errors: [...document.querySelectorAll(".modal-field-error")].map((e) => e.textContent.trim()),
    });
  `),
);
check(cleared.errors.length === 0, "editing clears the field errors", JSON.stringify(cleared.errors));

const badPhone = JSON.parse(
  await evaluate(`
    const set = (id, value) => {
      const el = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-phone", "98765");
    document.querySelector(".modal-form").requestSubmit();
    await new Promise((r) => setTimeout(r, 200));
    return JSON.stringify({
      errors: [...document.querySelectorAll(".modal-field-error")].map((e) => e.textContent.trim()),
      opened: window.__opened,
    });
  `),
);
check(
  badPhone.errors.some((e) => /8 to 15 digits/i.test(e)),
  "a too-short phone number is rejected with the actual rule",
  JSON.stringify(badPhone.errors),
);
check(badPhone.opened === "not called", "invalid phone does not open WhatsApp");

const pastDate = JSON.parse(
  await evaluate(`
    const set = (id, value, proto) => {
      const el = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-phone", "+91 98765 43210", window.HTMLInputElement.prototype);
    set("modal-date", "2020-01-01", window.HTMLInputElement.prototype);
    document.querySelector(".modal-form").requestSubmit();
    await new Promise((r) => setTimeout(r, 200));
    return JSON.stringify({
      errors: [...document.querySelectorAll(".modal-field-error")].map((e) => e.textContent.trim()),
      opened: window.__opened,
    });
  `),
);
check(
  pastDate.errors.some((e) => /today or a later date/i.test(e)),
  "a past date is rejected with a reason",
  JSON.stringify(pastDate.errors),
);

const good = JSON.parse(
  await evaluate(`
    const set = (id, value) => {
      const el = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-date", "");
    document.querySelector(".modal-form").requestSubmit();
    await new Promise((r) => setTimeout(r, 400));
    return JSON.stringify({
      opened: window.__opened,
      errors: document.querySelectorAll(".modal-field-error").length,
      stillOpen: !!document.querySelector("[role='dialog']"),
    });
  `),
);
check(good.opened.startsWith("https://wa.me/"), "a valid form hands off to WhatsApp", String(good.opened).slice(0, 40));
check(good.errors === 0, "no errors remain on a valid submit");
check(!good.stillOpen, "the overlay closes once the hand-off happens");

// Pop-up blocker: say so and keep the data.
const blocked = JSON.parse(
  await evaluate(`
    window.open = () => null;
    document.querySelector(".hero-book-btn").click();
    await new Promise((r) => setTimeout(r, 400));
    const set = (id, value) => {
      const el = document.getElementById(id);
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("modal-patient-name", "Asha Verma");
    set("modal-phone", "+91 98765 43210");
    document.querySelector(".modal-form").requestSubmit();
    await new Promise((r) => setTimeout(r, 400));
    const banner = document.querySelector(".modal-banner--error");
    return JSON.stringify({
      banner: banner ? banner.textContent.trim() : null,
      link: banner ? banner.querySelector("a")?.getAttribute("href")?.slice(0, 16) : null,
      stillOpen: !!document.querySelector("[role='dialog']"),
      name: document.getElementById("modal-patient-name")?.value,
    });
  `),
);
check(
  blocked.banner && /blocked the WhatsApp window/i.test(blocked.banner),
  "a blocked window is explained, not silently ignored",
  blocked.banner,
);
check(String(blocked.link).startsWith("https://wa.me/"), "the fallback offers a working link", blocked.link);
check(blocked.stillOpen && blocked.name === "Asha Verma", "the entered details survive the failure");

/* -------------------------------- 2. login ------------------------------- */

/* ----------------------------- 3. admin forms ---------------------------- */

group("C. Admin forms");

if (!PASSWORD) {
  check("admin credentials available", false, "set ADMIN_PASSWORD in .env.local");
} else {
  await goto("/admin/login");
  await sleep(700);
  const signedIn = await evaluate(`
    document.querySelector("#login-email").value = ${JSON.stringify(EMAIL)};
    document.querySelector("#login-password").value = ${JSON.stringify(PASSWORD)};
    document.querySelector("form").requestSubmit();
    await new Promise((r) => setTimeout(r, 3500));
    return location.pathname;
  `);
  check(signedIn === "/admin", "sign in succeeds with the right password", signedIn);

  // A required field rejected by the server: field error + focus, not a banner alone.
  await goto("/admin/home");
  await sleep(1200);
  const homeReject = JSON.parse(
    await evaluate(`
      const input = document.querySelector("[name='hero-headline']");
      const proto = input.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(input, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.closest("form").querySelector("button[type='submit']").click();
      await new Promise((r) => setTimeout(r, 2500));
      const error = document.querySelector(".admin-error");
      return JSON.stringify({
        error: error ? error.textContent.trim() : null,
        invalid: input.getAttribute("aria-invalid"),
        focused: document.activeElement?.getAttribute("name"),
        kept: document.querySelector("[name='about-lead']")?.value?.length > 0,
      });
    `),
  );
  check(homeReject.error === "A headline is required.", "a rejected save names the field rule", homeReject.error);
  check(homeReject.invalid === "true", "the rejected field is marked invalid");
  check(homeReject.focused === "hero-headline", "focus lands on the rejected field", homeReject.focused);

  // Correcting the value clears the message without another save.
  const homeCorrected = JSON.parse(
    await evaluate(`
      const input = document.querySelector("[name='hero-headline']");
      const proto = input.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      setter.call(input, "Meet Dr. Amit Aggrawal");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      return JSON.stringify({ error: document.querySelector(".admin-error")?.textContent.trim() ?? null });
    `),
  );
  check(homeCorrected.error === null, "editing the field clears its error", homeCorrected.error);

  // Password confirmation: caught in the browser, shown under the field.
  await goto("/admin/account");
  await sleep(1200);
  const passwordMismatch = JSON.parse(
    await evaluate(`
      const set = (id, value) => {
        const el = document.getElementById(id);
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      set("current-password", "whatever-the-current-one-is");
      set("new-password", "A-long-enough-passphrase1");
      set("confirm-password", "A-different-passphrase1");
      document.getElementById("confirm-password").closest("form").requestSubmit();
      await new Promise((r) => setTimeout(r, 600));
      return JSON.stringify({
        error: document.getElementById("confirm-password-error")?.textContent.trim() ?? null,
        invalid: document.getElementById("confirm-password")?.getAttribute("aria-invalid"),
        focused: document.activeElement?.id,
        banner: document.querySelector(".admin-banner--error")?.textContent.trim() ?? null,
      });
    `),
  );
  check(passwordMismatch.error === "Passwords do not match.", "mismatched passwords show under the confirm field", passwordMismatch.error);
  check(passwordMismatch.invalid === "true", "the confirm field is marked invalid");
  check(passwordMismatch.focused === "confirm-password", "focus goes to the mismatched field");
  check(passwordMismatch.banner === null, "no server round trip is needed for a client-detectable mismatch");

  // A deep link to a deleted post explains itself.
  await goto("/admin/blogs?edit=does-not-exist");
  await sleep(1200);
  const missing = await visibleText(".admin-banner--warn");
  check(
    missing && /no longer exists/i.test(missing),
    "an edit link to a missing article says so",
    missing,
  );

  // An unknown admin URL gets the admin 404, not the public one.
  await goto("/admin/not-a-page");
  await sleep(900);
  const admin404 = await visibleText("h1");
  check(
    admin404 === "This admin page doesn’t exist" || admin404 === "This admin page doesn't exist",
    "unknown admin paths get the admin 404",
    admin404,
  );

  // Expired session during a save: the action must land on the sign-in screen.
  await evaluate(`document.cookie.split(";").forEach((c) => { document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); }); return 1;`);
  await send("Network.clearBrowserCookies");
  // The gate redirects this navigation, so wait for where it lands rather than
  // for the address that was asked for.
  await send("Page.navigate", { url: `${ORIGIN}/admin/blogs` }, browser.sessionId);
  await browser.waitFor(`return location.pathname.startsWith("/admin/login");`, {
    timeout: 20000,
  });
  await sleep(400);
  const expiredRedirect = await evaluate(`
    return { path: location.pathname + location.search };
  `);
  check(
    expiredRedirect.path.startsWith("/admin/login"),
    "a request without a session lands on the sign-in screen",
    expiredRedirect.path,
  );
}

/* ---------------------------- 4. public 404 ------------------------------ */

group("D. Page-level");

await goto("/this-page-does-not-exist");
await sleep(600);
const notFoundText = await visibleText("h1");
check(notFoundText === "This page does not exist.", "unknown pages get the branded 404", notFoundText);
const notFoundStatus = await evaluate(`
  const res = await fetch(location.href, { redirect: "manual" });
  return res.status;
`);
check(notFoundStatus === 404, "the 404 page keeps the 404 status", String(notFoundStatus));

await goto("/blog/no-such-article");
await sleep(600);
const article404 = await visibleText("h1");
check(article404 === "This page does not exist.", "unknown article slugs get the 404 page", article404);

group("E. Sign-in failures");

await goto("/admin/login");
await sleep(800);
const emptyLogin = JSON.parse(
  await evaluate(`
    document.querySelector("#login-email").value = "";
    document.querySelector("#login-password").value = "";
    document.querySelector("form").requestSubmit();
    await new Promise((r) => setTimeout(r, 2500));
    return JSON.stringify({
      email: document.querySelector("#login-email-error")?.textContent.trim() ?? null,
      password: document.querySelector("#login-password-error")?.textContent.trim() ?? null,
      path: location.pathname,
    });
  `),
);
check(emptyLogin.email === "Enter your email address.", "empty email gets its own message", emptyLogin.email);
check(emptyLogin.password === "Enter your password.", "empty password gets its own message", emptyLogin.password);
check(emptyLogin.path === "/admin/login", "an invalid sign-in does not navigate");

const wrongPassword = JSON.parse(
  await evaluate(`
    document.querySelector("#login-password").value = "definitely-not-the-password";
    document.querySelector("form").requestSubmit();
    await new Promise((r) => setTimeout(r, 3000));
    const banner = document.querySelector(".admin-banner--error");
    return JSON.stringify({
      banner: banner ? banner.textContent.trim() : null,
      invalid: document.querySelector("#login-password")?.getAttribute("aria-invalid"),
      path: location.pathname,
    });
  `),
);
check(
  wrongPassword.banner && /incorrect/i.test(wrongPassword.banner),
  "wrong credentials say the sign-in failed",
  wrongPassword.banner,
);
check(!/does not exist|no account with/i.test(wrongPassword.banner ?? ""), "the message does not disclose whether the account exists");
check(wrongPassword.invalid === "true", "the password field is marked invalid");
check(wrongPassword.path === "/admin/login", "wrong credentials do not sign anyone in");

await goto("/admin/login?expired=1");
await sleep(600);
const expiredNotice = await visibleText(".admin-banner--info");
check(
  expiredNotice && /session has expired/i.test(expiredNotice),
  "an expired session is explained on the sign-in screen",
  expiredNotice,
);

const rateLimit = JSON.parse(
  await evaluate(`
    // Five failures trip the limiter; the sixth attempt is the message we want.
    let last = null;
    for (let i = 0; i < 6; i++) {
      document.querySelector("#login-password").value = "wrong-again";
      document.querySelector("form").requestSubmit();
      await new Promise((r) => setTimeout(r, 1400));
      const banner = document.querySelector(".admin-banner--error");
      last = banner ? banner.textContent.trim() : last;
    }
    return JSON.stringify({ last });
  `),
);
check(
  rateLimit.last && /too many attempts/i.test(rateLimit.last),
  "repeated failures hit the rate limit with a clear message",
  rateLimit.last,
);

/* --------------------------------- verdict ------------------------------- */

const failed = results.filter((r) => !r.ok);
await browser.close();

console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  for (const f of failed) console.log(`  FAIL  [${f.group}] ${f.name}${f.detail ? ` — ${f.detail}` : ""}`);
  process.exit(1);
}
