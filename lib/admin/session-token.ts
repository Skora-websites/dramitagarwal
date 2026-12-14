/**
 * Session-cookie signing, in a module that touches nothing request-scoped.
 *
 * The proxy runs before the app and cannot use `next/headers`, so both the proxy
 * and the auth module verify the same value through this file. It is still not
 * the authorization boundary — every page and action re-reads the session — it
 * just keeps a forged cookie from reaching a dashboard render at all.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const SESSION_COOKIE = "noc_admin_session";

type AccountSnapshot = {
  sessionSecret?: string;
  sessions?: { id: string; expiresAt: string }[];
};

function readAccount(): AccountSnapshot | null {
  try {
    const file = path.join(process.cwd(), "data", "cms", "account.json");
    return JSON.parse(fs.readFileSync(file, "utf8")) as AccountSnapshot;
  } catch {
    return null;
  }
}

/**
 * The key that signs the cookie. `ADMIN_SECRET` wins when it is set, so the
 * signing key can live outside the data directory (and survive a copy of it).
 * Changing it signs every existing device out, which is the intended effect.
 */
export function sessionSigningKey(fileSecret: string | undefined): string | null {
  const fromEnv = process.env.ADMIN_SECRET?.trim();
  if (fromEnv) return fromEnv;
  return fileSecret?.trim() ? fileSecret.trim() : null;
}

export function signSessionId(sessionId: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(sessionId).digest("base64url");
}

export function makeCookieValue(sessionId: string, secret: string): string {
  return `${sessionId}.${signSessionId(sessionId, secret)}`;
}

/** Verified session id, or null for a missing/forged/expired cookie. */
export function verifySessionCookie(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const [id, signature] = raw.split(".");
  if (!id || !signature) return null;

  const account = readAccount();
  const secret = sessionSigningKey(account?.sessionSecret);
  if (!account || !secret) return null;

  const expected = signSessionId(id, secret);
  const given = Buffer.from(signature, "utf8");
  const want = Buffer.from(expected, "utf8");
  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return null;

  const session = account.sessions?.find((item) => item.id === id);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) return null;

  return id;
}
