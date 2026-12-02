// Who owns the main thread during the first load? Self time, by function.
import { launch } from "./cdp.mjs";

const b = await launch({ port: 9342 });
const send = (m, p) => b.send(m, p, b.sessionId);

await send("Emulation.setDeviceMetricsOverride", {
  width: 390, height: 844, deviceScaleFactor: 3, mobile: true,
}, b.sessionId);
await send("Emulation.setCPUThrottlingRate", { rate: 4 }, b.sessionId);
await send("Network.enable");
await send("Network.emulateNetworkConditions", {
  offline: false, latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
  connectionType: "cellular4g",
}, b.sessionId);

await send("Profiler.enable");
await send("Profiler.setSamplingInterval", { interval: 250 });
await send("Profiler.start");
await b.goto(process.argv[2] ?? "http://127.0.0.1:3011/");
await new Promise((r) => setTimeout(r, 6000));
const { profile } = await send("Profiler.stop");

const byId = new Map(profile.nodes.map((n) => [n.id, n]));
const self = new Map();
const total = profile.timeDeltas.reduce((a, b2) => a + b2, 0);

// timeDeltas[i] is the time spent in samples[i]; attribute to that node.
profile.samples.forEach((id, i) => {
  const node = byId.get(id);
  if (!node) return;
  const f = node.callFrame;
  const url = (f.url || "").replace(/^https?:\/\/[^/]+/, "").slice(0, 70);
  const label = `${f.functionName || "(anonymous)"} ${url}:${f.lineNumber + 1}`;
  self.set(label, (self.get(label) ?? 0) + (profile.timeDeltas[i] ?? 0));
});

const rows = [...self.entries()].sort((a, b2) => b2[1] - a[1]).slice(0, 22);
console.log(`total sampled ${Math.round(total / 1000)}ms`);
for (const [label, us] of rows) {
  console.log(`${(us / 1000).toFixed(0).padStart(6)}ms  ${label}`);
}
await b.close();
