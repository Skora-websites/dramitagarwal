import { launch } from "./cdp.mjs";

const URL_ = process.argv[2] ?? process.env.PERF_URL ?? "http://127.0.0.1:3011/";
const b = await launch({ port: 9340 });

const send = (m, p, s) => b.send(m, p, s);

// Mobile: Pixel-ish viewport, touch (so `pointer: coarse`, which is what makes
// the site park its ambient canvases), slow 4G, 4x CPU slowdown.
await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 3, mobile: true,
}, b.sessionId);
await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 },
  b.sessionId);
await send("Emulation.setUserAgentOverride", {
  userAgent:
    "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
}, b.sessionId);
await send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU ?? 4) }, b.sessionId);
if (process.env.BLOCKJS === "1") {
  await send("Network.setBlockedURLs", { urls: ["*_next/static/chunks/*"] }, b.sessionId);
}
if (process.env.NOJS === "1") {
  await send("Emulation.setScriptExecutionDisabled", { value: true }, b.sessionId);
}
if (process.env.REDUCED === "1") {
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  }, b.sessionId);
}
await send("Network.enable", {
  maxTotalBufferSize: 100_000_000, maxResourceBufferSize: 50_000_000,
}, b.sessionId);
await send("Network.emulateNetworkConditions", {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
  connectionType: "cellular4g",
}, b.sessionId);

const resources = [];
b.on((msg) => {
  if (msg.method === "Network.loadingFinished") {
    resources.push(msg.params);
  }
});

// Instrument every new document before any of its own script runs.
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `
    window.__lcp = 0; window.__cls = 0; window.__long = [];
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = Math.max(window.__lcp, e.startTime + e.duration); }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push({ start: e.startTime, dur: e.duration }); }).observe({ type: "longtask", buffered: true });
    } catch (error) { /* older browser */ }
  `,
}, b.sessionId);

const start = Date.now();
await b.goto(URL_);
await new Promise((r) => setTimeout(r, 9000));

const data = await b.evaluate(`
  const nav = performance.getEntriesByType("navigation")[0] ?? {};
  const paint = Object.fromEntries(performance.getEntriesByType("paint").map((p) => [p.name, p.startTime]));
  const res = performance.getEntriesByType("resource").map((r) => ({
    name: r.name, type: r.initiatorType, bytes: r.transferSize || r.encodedBodySize || 0,
    ms: Math.round(r.duration), start: Math.round(r.startTime),
  }));
  return {
    fcp: Math.round(paint["first-contentful-paint"] ?? 0),
    lcp: Math.round(window.__lcp),
    domContentLoaded: Math.round(nav.domContentLoadedEventEnd ?? 0),
    load: Math.round(nav.loadEventEnd ?? 0),
    cls: Number(window.__cls.toFixed(3)),
    longTasks: window.__long,
    domNodes: document.getElementsByTagName("*").length,
    scripts: [...document.querySelectorAll("script[src]")].map((s) => s.src),
    resources: res,
  };
`);

const byType = {};
for (const r of data.resources) {
  const key = r.type || "other";
  byType[key] = byType[key] || { count: 0, bytes: 0 };
  byType[key].count += 1;
  byType[key].bytes += r.bytes;
}

const totalBytes = data.resources.reduce((sum, r) => sum + r.bytes, 0);
const longTaskTotal = data.longTasks.reduce((sum, t) => sum + Math.max(0, t.dur - 50), 0);
const biggest = [...data.resources].sort((a, b2) => b2.bytes - a.bytes).slice(0, 12);

console.log(JSON.stringify({
  url: URL_,
  wallClockMs: Date.now() - start,
  fcp: data.fcp, lcp: data.lcp, load: data.load, dcl: data.domContentLoaded,
  cls: data.cls, domNodes: data.domNodes,
  totalKb: Math.round(totalBytes / 1024),
  byType: Object.fromEntries(Object.entries(byType).map(([k, v]) => [k, { count: v.count, kb: Math.round(v.bytes / 1024) }])),
  longTaskCount: data.longTasks.length,
  totalBlockingMs: Math.round(longTaskTotal),
  longestTasks: data.longTasks.sort((a, b2) => b2.dur - a.dur).slice(0, 5).map((t) => ({ at: Math.round(t.start), ms: Math.round(t.dur) })),
  biggest: biggest.map((r) => ({ kb: Math.round(r.bytes / 1024), name: r.name.replace(/^https?:\/\/[^/]+/, ""), type: r.type, ms: r.ms })),
}, null, 2));

await b.close();
