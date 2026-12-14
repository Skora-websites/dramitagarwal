/**
 * Fetching a URL that a person typed, without letting them reach the server's
 * own network.
 *
 * The image-import path used to block a list of host names, which a crafted DNS
 * name or a redirect walked straight through. This module checks every hop:
 * the scheme, the port, the resolved addresses (including IPv6 and IPv4-mapped
 * addresses), and the redirect target before it is fetched. The body is capped
 * while it streams, so a slow endless response cannot exhaust memory.
 *
 * It is still not a proxy. A determined attacker who controls DNS can answer
 * differently between our lookup and the fetch; only a network-level egress rule
 * closes that gap. See docs/security/audit.md.
 */

import dns from "node:dns/promises";
import net from "node:net";

export class UnsafeUrlError extends Error {}

const MAX_BYTES_DEFAULT = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 8000;

function isPrivateIPv4(address: string): boolean {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((value) => !Number.isInteger(value))) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local, cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // carrier NAT
  if (a >= 224) return true; // multicast and reserved
  return false;
}

function isPrivateIPv6(address: string): boolean {
  const value = address.toLowerCase();
  if (value === "::" || value === "::1") return true;
  if (value.startsWith("fc") || value.startsWith("fd")) return true; // unique local
  if (value.startsWith("fe80")) return true; // link local
  if (value.startsWith("::ffff:")) return isPrivateIPv4(value.slice(7));
  return false;
}

/** True when the address must not be reached from this server. */
export function isBlockedAddress(address: string): boolean {
  if (net.isIPv4(address)) return isPrivateIPv4(address);
  if (net.isIPv6(address)) return isPrivateIPv6(address);
  return true;
}

async function assertPublicHost(hostname: string): Promise<void> {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host) throw new UnsafeUrlError("That address has no host.");
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    throw new UnsafeUrlError("That host is not allowed.");
  }

  const literal = net.isIP(host);
  const addresses = literal
    ? [host]
    : (await dns.lookup(host, { all: true, verbatim: true })).map((entry) => entry.address);

  if (!addresses.length) throw new UnsafeUrlError("That host could not be resolved.");
  if (addresses.some(isBlockedAddress)) {
    throw new UnsafeUrlError("That address points into a private network.");
  }
}

function checkUrlShape(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Only http(s) URLs can be imported.");
  }
  if (url.username || url.password) {
    throw new UnsafeUrlError("Remove the username and password from that URL.");
  }
  if (url.port && url.port !== "80" && url.port !== "443") {
    throw new UnsafeUrlError("Only the standard web ports are allowed.");
  }
}

export type FetchedBinary = { bytes: Buffer; contentType: string; finalUrl: string };

/** Fetch an http(s) URL, following at most three public redirects, capped. */
export async function fetchPublicBinary(
  rawUrl: string,
  maxBytes = MAX_BYTES_DEFAULT,
): Promise<FetchedBinary> {
  let current: URL;
  try {
    current = new URL(rawUrl);
  } catch {
    throw new UnsafeUrlError("That address is not valid.");
  }

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    checkUrlShape(current);
    await assertPublicHost(current.hostname);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(current, {
        signal: controller.signal,
        // Redirects are followed by hand so every hop passes the checks above.
        redirect: "manual",
        headers: { accept: "image/*" },
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) throw new UnsafeUrlError("That link redirected nowhere.");
        current = new URL(location, current);
        continue;
      }

      if (!response.ok) {
        throw new UnsafeUrlError(`Could not fetch the image (HTTP ${response.status}).`);
      }

      const declaredLength = Number(response.headers.get("content-length") ?? "0");
      if (declaredLength && declaredLength > maxBytes) {
        throw new UnsafeUrlError("That image is over 5 MB.");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new UnsafeUrlError("That address returned no data.");

      const chunks: Uint8Array[] = [];
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new UnsafeUrlError("That image is over 5 MB.");
        }
        chunks.push(value);
      }

      return {
        bytes: Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))),
        contentType: (response.headers.get("content-type") ?? "").split(";")[0].trim(),
        finalUrl: current.toString(),
      };
    } catch (error) {
      if (error instanceof UnsafeUrlError) throw error;
      if (error instanceof Error && error.name === "AbortError") {
        throw new UnsafeUrlError("That host took too long to answer.");
      }
      throw new UnsafeUrlError("Could not reach that image.");
    } finally {
      clearTimeout(timer);
    }
  }

  throw new UnsafeUrlError("That link redirected too many times.");
}
