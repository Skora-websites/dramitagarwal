/**
 * Unit checks for the security helpers, run with Node's TypeScript type
 * stripping:
 *
 *   node --experimental-strip-types scripts/security/units.mjs
 *
 * These are the guards behind the image import and upload paths.
 */

import { isBlockedAddress, fetchPublicBinary } from "../../lib/security/safe-fetch.ts";
import { sniffImageType } from "../../lib/security/image-type.ts";

const results = [];
const check = (name, pass, detail = "") => {
  results.push(Boolean(pass));
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${pass || !detail ? "" : `\n      → ${detail}`}`);
};

/* --------------------------- address blocking --------------------------- */

for (const address of [
  "127.0.0.1",
  "10.1.2.3",
  "172.16.0.1",
  "172.31.255.254",
  "192.168.1.1",
  "169.254.169.254",
  "100.64.0.1",
  "0.0.0.0",
  "::1",
  "fd00::1",
  "fe80::1",
  "::ffff:127.0.0.1",
]) {
  check(`blocks ${address}`, isBlockedAddress(address));
}

for (const address of ["93.184.216.34", "8.8.8.8", "2606:4700:4700::1111"]) {
  check(`allows ${address}`, !isBlockedAddress(address));
}

/* ------------------------------ URL guards ------------------------------ */

const blocked = async (url) => {
  try {
    await fetchPublicBinary(url, 1024);
    return false;
  } catch (error) {
    return error.message;
  }
};

for (const url of [
  "http://localhost/",
  "http://127.0.0.1:3124/",
  "http://169.254.169.254/latest/meta-data/",
  "http://[::1]/",
  "http://10.0.0.1/",
  "file:///etc/passwd",
  "http://localtest.me/",
  "http://user:pass@example.com/",
  "http://example.com:8080/",
]) {
  const outcome = await blocked(url);
  check(`refuses ${url}`, typeof outcome === "string", String(outcome));
}

/* ---------------------------- image sniffing ---------------------------- */

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0]);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
const webp = Buffer.concat([
  Buffer.from("RIFF", "ascii"),
  Buffer.from([0, 0, 0, 0]),
  Buffer.from("WEBP", "ascii"),
  Buffer.alloc(8),
]);
const avif = Buffer.concat([
  Buffer.from([0, 0, 0, 0]),
  Buffer.from("ftypavif", "ascii"),
  Buffer.alloc(8),
]);
const html = Buffer.from("<!doctype html><script>alert(1)</script>".padEnd(40, " "));
const gif = Buffer.from("GIF89a".padEnd(20, " "));

check("detects PNG", sniffImageType(png)?.type === "image/png");
check("detects JPEG", sniffImageType(jpeg)?.type === "image/jpeg");
check("detects WebP", sniffImageType(webp)?.type === "image/webp");
check("detects AVIF", sniffImageType(avif)?.type === "image/avif");
check("rejects HTML", sniffImageType(html) === null);
check("rejects GIF (not served by the site)", sniffImageType(gif) === null);

const failed = results.filter((value) => !value).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
