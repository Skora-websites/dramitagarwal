import { launch } from "./cdp.mjs";
const b = await launch({ port: 9352 });
const send = (m, p) => b.send(m, p, b.sessionId);
const logs = [];
b.on((msg) => {
  if (msg.method === "Runtime.consoleAPICalled")
    logs.push(msg.params.type + ": " + msg.params.args.map(a => a.value ?? a.description ?? "").join(" ").slice(0, 300));
  if (msg.method === "Runtime.exceptionThrown")
    logs.push("EXCEPTION: " + (msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text).slice(0, 500));
  if (msg.method === "Log.entryAdded") logs.push("LOG " + msg.params.entry.level + ": " + msg.params.entry.text.slice(0, 300));
});
await send("Runtime.enable");
await send("Log.enable");
await b.goto("http://127.0.0.1:3011/");
await new Promise(r => setTimeout(r, 4000));
console.log(logs.slice(0, 15).join("\n") || "no console output");
const r = await send("Runtime.evaluate", { expression: `JSON.stringify({counter: document.querySelector('.sbt-counter')?.textContent, hint: document.querySelector('.sbt-hint')?.style.opacity, b0: document.querySelectorAll('.sbt-block-wrap p')[0]?.style.getPropertyValue('--b')})`, returnByValue: true });
console.log(r.result.value);
await b.close();
