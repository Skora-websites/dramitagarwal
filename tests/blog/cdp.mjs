/**
 * A very small Chrome DevTools Protocol client.
 *
 * The project has no test runner and no browser automation dependency, so this
 * speaks the protocol directly over Node's built-in WebSocket and drives the Edge
 * build already installed on the machine. Enough for real clicks, real typing and
 * — the reason it exists — a real Ctrl+V paste from the OS clipboard.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CANDIDATES = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

function findBrowser() {
  const found = CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error("No Chromium browser found for the test suite.");
  return found;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForJson(url, timeout = 20000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return await response.json();
    } catch {
      /* not up yet */
    }
    await sleep(150);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function portIsLive(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
      signal: AbortSignal.timeout(400),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function launch({ port = 9333, headless = true } = {}) {
  // A crashed run leaves its browser listening. Attaching to it would reuse that
  // run's profile and cookies (a signed-in admin session, for one), so take the
  // first port nobody answers on.
  while (await portIsLive(port)) port += 1;

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "clinic-cdp-"));
  const browser = spawn(
    findBrowser(),
    [
      headless ? "--headless=new" : "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--window-size=1440,1000",
      "about:blank",
    ],
    { stdio: "ignore", detached: false },
  );

  const version = await waitForJson(`http://127.0.0.1:${port}/json/version`);

  const socket = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
      else resolve(message.result);
      return;
    }
    for (const listener of listeners) listener(message);
  });

  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params, sessionId }));
    });

  const target = await send("Target.createTarget", { url: "about:blank" });
  const attached = await send("Target.attachToTarget", {
    targetId: target.targetId,
    flatten: true,
  });
  const sessionId = attached.sessionId;

  const on = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  // The admin forms guard against losing unsaved changes with `beforeunload`.
  // That dialog blocks the renderer, so a half-edited form would freeze the next
  // navigation forever. Accept any dialog the page raises instead.
  await send("Page.enable", {}, sessionId);
  on((message) => {
    if (message.sessionId !== sessionId) return;
    if (message.method === "Page.javascriptDialogOpening") {
      send("Page.handleJavaScriptDialog", { accept: true }, sessionId).catch(() => {});
    }
  });

  const api = {
    send,
    on,
    sessionId,
    /** Run a function body in the page and return its value. */
    async evaluate(body, { timeout = 20000 } = {}) {
      const expression = `(async () => { ${body} })()`;
      const result = await send(
        "Runtime.evaluate",
        {
          expression,
          awaitPromise: true,
          returnByValue: true,
          userGesture: true,
          timeout,
        },
        sessionId,
      );
      if (result.exceptionDetails) {
        const detail =
          result.exceptionDetails.exception?.description ??
          result.exceptionDetails.text ??
          "evaluation failed";
        throw new Error(detail);
      }
      return result.result.value;
    },
    async goto(url, { wait = "complete" } = {}) {
      await send("Page.navigate", { url }, sessionId);
      await api.waitFor(
        `return document.readyState === "complete" && location.href === ${JSON.stringify(url)};`,
        { timeout: 30000 },
      );
      if (wait === "dom") return;
      await sleep(120);
    },
    async waitFor(body, { timeout = 15000, interval = 120 } = {}) {
      const deadline = Date.now() + timeout;
      let last;
      while (Date.now() < deadline) {
        try {
          last = await api.evaluate(body);
          if (last) return last;
        } catch (error) {
          last = error.message;
        }
        await sleep(interval);
      }
      throw new Error(`Timed out: ${body.slice(0, 120)} (last: ${last})`);
    },
    async text(selector) {
      return api.evaluate(
        `const el = document.querySelector(${JSON.stringify(selector)}); return el ? el.textContent.trim() : null;`,
      );
    },
    async click(selector, { index = 0 } = {}) {
      const clicked = await api.evaluate(`
        const list = [...document.querySelectorAll(${JSON.stringify(selector)})];
        const el = list[${index}];
        if (!el) return false;
        el.scrollIntoView({ block: "center" });
        el.click();
        return true;
      `);
      if (!clicked) throw new Error(`Nothing to click for ${selector}`);
      await sleep(80);
    },
    /** Type into a React-controlled input/textarea/select. */
    async fill(selector, value) {
      const ok = await api.evaluate(`
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return false;
        const proto = el.tagName === "TEXTAREA"
          ? window.HTMLTextAreaElement.prototype
          : el.tagName === "SELECT"
            ? window.HTMLSelectElement.prototype
            : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        setter.call(el, ${JSON.stringify(value)});
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      `);
      if (!ok) throw new Error(`No field for ${selector}`);
      await sleep(60);
    },
    /** Real keystrokes into whatever is focused. */
    async type(value) {
      await send("Input.insertText", { text: value }, sessionId);
      await sleep(60);
    },
    async pressEnter() {
      for (const type of ["keyDown", "keyUp"]) {
        await send(
          "Input.dispatchKeyEvent",
          { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 },
          sessionId,
        );
      }
      await sleep(60);
    },
    /** A genuine Ctrl+V: the browser fires a paste event with the OS clipboard. */
    async pasteFromClipboard() {
      await send(
        "Input.dispatchKeyEvent",
        {
          type: "keyDown",
          modifiers: 2,
          key: "v",
          code: "KeyV",
          text: "",
          windowsVirtualKeyCode: 86,
          nativeVirtualKeyCode: 86,
        },
        sessionId,
      );
      await send(
        "Input.dispatchKeyEvent",
        {
          type: "keyUp",
          modifiers: 2,
          key: "v",
          code: "KeyV",
          windowsVirtualKeyCode: 86,
          nativeVirtualKeyCode: 86,
        },
        sessionId,
      );
    },
    async cookies() {
      try {
        const result = await send("Network.getCookies", {}, sessionId);
        return result.cookies;
      } catch {
        // Newer builds only expose the storage-level command.
        const result = await send("Storage.getCookies", {});
        return result.cookies ?? [];
      }
    },
    async close() {
      try {
        socket.close();
      } catch {
        /* already gone */
      }
      try {
        browser.kill();
      } catch {
        /* already gone */
      }
      await sleep(200);
      try {
        fs.rmSync(profile, { recursive: true, force: true });
      } catch {
        /* windows sometimes holds the lock */
      }
    },
  };

  await send("Page.enable", {}, sessionId);
  await send("Runtime.enable", {}, sessionId);
  await send("Network.enable", {}, sessionId);
  await send("DOM.enable", {}, sessionId);

  return api;
}
