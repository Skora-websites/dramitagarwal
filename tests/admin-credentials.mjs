/**
 * One place that decides which admin login the browser suites use.
 *
 * Order: `TEST_ADMIN_PASSWORD` → `ADMIN_PASSWORD` → the `ADMIN_PASSWORD` line in
 * `.env.local`. The value is read from the environment, never printed. Keeping
 * this in one helper stops each suite from carrying its own stale default — the
 * blog suite used to hard-code a password that no longer existed.
 */

import fs from "node:fs";

const ENV_LOCAL = ".env.local";

function fromEnvLocal(key) {
  try {
    const line = fs
      .readFileSync(ENV_LOCAL, "utf8")
      .split(/\r?\n/)
      .find((row) => row.startsWith(`${key}=`));
    return line ? line.slice(key.length + 1).trim().replace(/^["']|["']$/g, "") : null;
  } catch {
    return null;
  }
}

export function adminCredentials() {
  return {
    email:
      process.env.TEST_ADMIN_EMAIL ??
      process.env.ADMIN_EMAIL ??
      "admin@noidaorthopedicclinic.com",
    password:
      process.env.TEST_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? fromEnvLocal("ADMIN_PASSWORD") ?? "",
  };
}

/** Exit early with a readable message instead of failing at the login form. */
export function requireAdminCredentials() {
  const credentials = adminCredentials();
  if (!credentials.password) {
    console.error(
      "No admin password. Set TEST_ADMIN_PASSWORD, or put ADMIN_PASSWORD in .env.local.",
    );
    process.exit(1);
  }
  return credentials;
}
