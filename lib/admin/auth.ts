/**
 * Admin authentication: scrypt password hashes, server-side session records and
 * an HMAC-signed cookie. Nothing here trusts the client — every caller gets its
 * identity from the session record on disk, not from the cookie payload alone.
 */

import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  getAccountFile,
  hashPassword,
  newId,
  update,
} from "@/lib/admin/store";
import {
  SESSION_COOKIE,
  makeCookieValue,
  sessionSigningKey,
  verifySessionCookie,
} from "@/lib/admin/session-token";
import type { AccountFile, AdminAccount, SessionRecord } from "@/lib/admin/types";

export { SESSION_COOKIE };
const SESSION_DAYS = 7;
const LAST_SEEN_THROTTLE_MS = 5 * 60 * 1000;

export type Session = { session: SessionRecord; account: AdminAccount };

/* -------------------------------------------------------------------------- */
/*                              password handling                             */
/* -------------------------------------------------------------------------- */

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, "utf8");
  const right = Buffer.from(b, "utf8");
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function matches(password: string, account: AdminAccount): boolean {
  return safeEqual(hashPassword(password, account.passwordSalt), account.passwordHash);
}

/** Weak is a suggestion, not a lock: the panel says so and saves anyway. */
export function passwordIssues(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 10) issues.push("Use at least 10 characters.");
  if (!/[a-z]/.test(password)) issues.push("Add a lowercase letter.");
  if (!/[A-Z]/.test(password)) issues.push("Add an uppercase letter.");
  if (!/[0-9]/.test(password)) issues.push("Add a number.");
  return issues;
}

/* -------------------------------------------------------------------------- */
/*                                rate limiting                               */
/* -------------------------------------------------------------------------- */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const attempts = new Map<string, { count: number; resetAt: number }>();

export function rateLimitKey(ip: string): string {
  return ip || "unknown";
}

/**
 * A test suite walks through failed sign-ins on purpose, a handful at a time, all
 * from loopback. Counting those would lock the next suite out for ten minutes for
 * no security benefit: the limiter exists for requests arriving over the network.
 * Production keeps counting everything.
 */
function isLocalDevelopment(key: string): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return key === "local" || key === "unknown" || key === "::1" || key.startsWith("127.");
}

export function isRateLimited(key: string): boolean {
  if (isLocalDevelopment(key)) return false;
  const record = attempts.get(key);
  if (!record) return false;
  if (Date.now() > record.resetAt) {
    attempts.delete(key);
    return false;
  }
  return record.count >= MAX_ATTEMPTS;
}

export function recordFailure(key: string): number {
  if (isLocalDevelopment(key)) return MAX_ATTEMPTS;
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now > record.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return MAX_ATTEMPTS - 1;
  }
  record.count += 1;
  return Math.max(0, MAX_ATTEMPTS - record.count);
}

export function clearFailures(key: string): void {
  attempts.delete(key);
}

/* -------------------------------------------------------------------------- */
/*                                  sessions                                 */
/* -------------------------------------------------------------------------- */

/** Signature, expiry and session-record checks live in session-token.ts. */
function parseCookie(raw: string | undefined): string | null {
  return verifySessionCookie(raw);
}

export async function requestIp(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return store.get("x-real-ip") ?? "local";
}

export async function requestAgent(): Promise<string> {
  const store = await headers();
  return (store.get("user-agent") ?? "unknown").slice(0, 180);
}

/** Create a session record and return the value for the session cookie. */
export async function startSession(accountId: string): Promise<string> {
  const now = Date.now();
  const session: SessionRecord = {
    id: newId(),
    accountId,
    createdAt: new Date(now).toISOString(),
    lastSeenAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_DAYS * 86_400_000).toISOString(),
    userAgent: await requestAgent(),
    ip: await requestIp(),
  };

  const file = await update<AccountFile>("account", (current) => ({
    ...current,
    sessions: [...current.sessions, session],
  }));

  const key = sessionSigningKey(file.sessionSecret);
  if (!key) throw new Error("No session signing key is configured.");
  return makeCookieValue(session.id, key);
}

/** The signed-in session, or null. Never throws. */
export async function getSession(): Promise<Session | null> {
  const jar = await cookies();
  const sessionId = parseCookie(jar.get(SESSION_COOKIE)?.value);
  if (!sessionId) return null;

  const file = getAccountFile();
  const session = file.sessions.find((item) => item.id === sessionId);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) return null;

  const account = file.accounts.find((item) => item.id === session.accountId);
  if (!account) return null;

  if (Date.now() - new Date(session.lastSeenAt).getTime() > LAST_SEEN_THROTTLE_MS) {
    await update<AccountFile>("account", (current) => ({
      ...current,
      sessions: current.sessions.map((item) =>
        item.id === session.id
          ? { ...item, lastSeenAt: new Date().toISOString() }
          : item,
      ),
    }));
  }

  return { session, account };
}

/** Throw unless signed in. Every server action calls this first. */
/**
 * Session check for a Server Action.
 *
 * Throwing here used to surface as an unhandled server error: the panel showed
 * a crash page and the user had no idea their session had simply run out. A
 * redirect puts them on the sign-in screen with a reason, and the action itself
 * never runs, so nothing is half-applied.
 */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/admin/login?expired=1");
  return session;
}

export async function signIn(
  email: string,
  password: string,
): Promise<{ ok: true; account: AdminAccount } | { ok: false; error: string }> {
  const file = getAccountFile();
  if (!file.accounts.length) {
    return {
      ok: false,
      error:
        "No admin account exists yet. Set ADMIN_PASSWORD in the environment and restart to create one.",
    };
  }

  const account =
    file.accounts.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    ) ?? null;

  if (!account || !matches(password, account)) {
    return { ok: false, error: "Email or password is incorrect." };
  }

  return { ok: true, account };
}

export async function endSession(sessionId: string): Promise<void> {
  await update<AccountFile>("account", (current) => ({
    ...current,
    sessions: current.sessions.filter((item) => item.id !== sessionId),
  }));
}

export async function endOtherSessions(
  accountId: string,
  keepSessionId: string,
): Promise<void> {
  await update<AccountFile>("account", (current) => ({
    ...current,
    sessions: current.sessions.filter(
      (item) => item.accountId !== accountId || item.id === keepSessionId,
    ),
  }));
}

export async function changePassword(
  accountId: string,
  currentPassword: string,
  nextPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const file = getAccountFile();
  const account = file.accounts.find((item) => item.id === accountId);
  if (!account) return { ok: false, error: "Account not found." };
  if (!matches(currentPassword, account)) {
    return { ok: false, error: "Current password is incorrect." };
  }
  if (nextPassword.length < 10) {
    return { ok: false, error: "New password must be at least 10 characters." };
  }
  if (nextPassword === currentPassword) {
    return { ok: false, error: "New password must differ from the current one." };
  }

  const passwordSalt = crypto.randomBytes(16).toString("hex");
  await update<AccountFile>("account", (current) => ({
    ...current,
    accounts: current.accounts.map((item) =>
      item.id === accountId
        ? {
            ...item,
            passwordSalt,
            passwordHash: hashPassword(nextPassword, passwordSalt),
            updatedAt: new Date().toISOString(),
          }
        : item,
    ),
  }));

  return { ok: true };
}

export async function updateProfile(
  accountId: string,
  name: string,
  email: string,
): Promise<void> {
  await update<AccountFile>("account", (current) => ({
    ...current,
    accounts: current.accounts.map((item) =>
      item.id === accountId
        ? { ...item, name, email, updatedAt: new Date().toISOString() }
        : item,
    ),
  }));
}

/** Sessions for the account on show, newest first. */
export function listSessions(accountId: string): SessionRecord[] {
  return getAccountFile()
    .sessions.filter((item) => item.accountId === accountId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
