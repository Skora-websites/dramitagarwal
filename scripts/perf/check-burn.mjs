import { launch } from "./cdp.mjs";
import fs from "node:fs";

const b = await launch({ port: 9351 });
const send = (m, p) => b.send(m, p, b.sessionId);

await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
}, );

await b.goto("http://127.0.0.1:3011/");
await new Promise((r) => setTimeout(r, 3000));

const probe = async (label) =>
  JSON.parse(
    (await send("Runtime.evaluate", {
      expression: `(() => {
        const block = document.querySelectorAll('.sbt-block-wrap p')[0];
        const wraps = [...document.querySelectorAll('.sbt-block-wrap')];
        return JSON.stringify({
          glyphs: document.querySelectorAll('.sbt-glyph').length,
          firstBlockGlyphs: block ? block.children.length : -1,
          tSet: block ? block.children[0].style.getPropertyValue('--t') : null,
          bSet: block ? block.style.getPropertyValue('--b') : null,
          wraps: wraps.map(w => ({ vis: w.style.visibility, op: w.style.opacity, tr: w.style.transform })),
          burntVisible: wraps.filter(w => w.style.visibility === 'visible').length,
        });
      })()`,
      returnByValue: true,
    })).result.value,
  );

console.log("top of page:", await probe());

// Scroll through the burn runway and sample.
for (const frac of [0.15, 0.35, 0.6]) {
  await send("Runtime.evaluate", {
    expression: `window.scrollTo(0, document.querySelector('.sbt-runway').getBoundingClientRect().top + window.scrollY + document.querySelector('.sbt-runway').offsetHeight * ${frac})`,
  });
  await new Promise((r) => setTimeout(r, 600));
  console.log(`burn @${frac}:`, await probe());
}

const shot = await send("Page.captureScreenshot", { format: "png" });
// .perf/ is a gitignored scratch directory, so make sure it exists before writing.
fs.mkdirSync(".perf", { recursive: true });
fs.writeFileSync(".perf/check-burn.png", Buffer.from(shot.data, "base64"));
console.log("wrote .perf/check-burn.png");

await b.close();

// Paragraphs should also read correctly (innerHTML path could double-escape).
