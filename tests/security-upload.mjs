import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { launch } from "./blog/cdp.mjs";

const BASE = process.env.ADMIN_TEST_URL ?? "http://127.0.0.1:3124";
const PASSWORD = process.env.ADMIN_TEST_PASSWORD ?? "";
if (!PASSWORD) {
  console.error("Set ADMIN_TEST_PASSWORD to the current admin password.");
  process.exit(1);
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sec-upload-"));
const pngPath = path.join(dir, "ok.png");
const fakePath = path.join(dir, "fake.png");

await sharp({
  create: { width: 8, height: 8, channels: 3, background: "#3366ff" },
})
  .png()
  .toFile(pngPath);
fs.writeFileSync(fakePath, "<!doctype html><script>alert(1)</script>".padEnd(200, " "));

const api = await launch({ port: 9588 });

try {
  await api.goto(`${BASE}/admin/login`);
  await api.waitFor(`return Boolean(document.querySelector("#login-email"));`, { timeout: 20000 });
  await api.fill("#login-email", "admin@noidaorthopedicclinic.com");
  await api.fill("#login-password", PASSWORD);
  await api.click('form button[type="submit"]');
  await api.waitFor(`return location.pathname === "/admin";`, { timeout: 20000 });

  await api.goto(`${BASE}/admin/blogs`);
  await api.waitFor(`return Boolean(document.querySelector("tr .admin-title-btn"));`, { timeout: 30000 });
  const deadline = Date.now() + 30000;
  let opened = false;
  while (Date.now() < deadline && !opened) {
    opened = Boolean(
      await api
        .waitFor(`return Boolean(document.querySelector("dialog[open]"));`, { timeout: 1500 })
        .catch(() => false),
    );
    if (opened) break;
    await api.evaluate(`
      const row = [...document.querySelectorAll("tr")].find((tr) => tr.textContent.includes("/blog/"));
      const button = row && [...row.querySelectorAll("button")].find((b) => b.textContent.trim() === "Edit");
      if (button) button.click();
      return true;
    `);
  }
  if (!opened) throw new Error("The blog editor never opened.");

  // The file input lives inside the image library panel.
  await api.evaluate(`
    const button = [...document.querySelectorAll("dialog[open] button")].find((b) =>
      b.textContent.trim() === "Choose from library",
    );
    if (button) button.click();
    return true;
  `);
  await api.waitFor(`return Boolean(document.querySelector('dialog[open] input[type="file"]'));`, { timeout: 10000 });

  const setFile = async (file) => {
    const { result } = await api.send(
      "Runtime.evaluate",
      { expression: `document.querySelector('dialog[open] input[type="file"]')`, returnByValue: false },
      api.sessionId,
    );
    await api.send("DOM.setFileInputFiles", { files: [file], objectId: result.objectId }, api.sessionId);
    // Click the real submit button: a trusted click is what the action expects.
    const { result: form } = await api.send(
      "Runtime.evaluate",
      {
        expression: `(() => {
          const button = [...document.querySelectorAll("dialog[open] button")].find((b) =>
            b.textContent.trim() === "Upload",
          );
          if (button) button.click();
          return Boolean(button);
        })()`,
        returnByValue: true,
      },
      api.sessionId,
    );
    return form.value;
  };

  console.log("submitted:", await setFile(pngPath));
  await api.waitFor(`return document.body.textContent.includes("Image uploaded.");`, { timeout: 20000 }).catch(() => null);
  console.log(
    "panel text:",
    await api.evaluate(`
      const field = document.querySelector("dialog[open] .admin-image-field");
      return field ? field.textContent.slice(-200) : "no field";
    `),
  );
  console.log(
    "valid png:",
    await api.evaluate(`return document.body.textContent.includes("Image uploaded.");`),
  );

  await setFile(fakePath);
  await api.waitFor(
    `return document.body.textContent.includes("is not a JPEG, PNG, WebP or AVIF image");`,
    { timeout: 20000 },
  ).catch(() => null);
  console.log(
    "fake png:",
    await api.evaluate(`
      const text = document.body.textContent;
      return {
        rejected: text.includes("is not a JPEG, PNG, WebP or AVIF image"),
        accepted: text.includes("Image uploaded."),
      };
    `),
  );
} finally {
  await api.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
