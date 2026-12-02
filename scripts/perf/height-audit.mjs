// Where the page height goes, section by section. Same emulation as measure.mjs.
import { launch } from "./cdp.mjs";

const b = await launch({ port: 9341 });
const send = (m, p) => b.send(m, p, b.sessionId);

await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 3, mobile: true,
}, b.sessionId);

await b.goto(process.argv[2] ?? "http://127.0.0.1:3011/");
await new Promise((r) => setTimeout(r, 4000));

const out = await b.evaluate(`
  const rows = [];
  const push = (label, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    rows.push({ label, h: Math.round(r.height), top: Math.round(r.top + window.scrollY) });
  };
  push("hero", document.querySelector(".hero"));
  push("burn", document.querySelector(".sbt-root"));
  for (const sel of [".about2", ".services", ".care-pathway", ".review", ".home-article-content-wrapper", ".gallery-section", ".faq", "footer", ".main-wrapper"]) {
    push(sel, document.querySelector(sel));
  }
  return JSON.stringify({
    docHeight: Math.round(document.documentElement.scrollHeight),
    screens: +(document.documentElement.scrollHeight / window.innerHeight).toFixed(1),
    rows,
  });
`);

console.log(JSON.stringify(JSON.parse(out), null, 1));
await b.close();
