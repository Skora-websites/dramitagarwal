/**
 * Set a known admin password, so the clinic can sign in for the handover.
 *
 * Run: node scripts/reset-admin-password.mjs "NewPassword123"
 * It rewrites data/cms/account.json: fresh scrypt salt + hash for the owner
 * account, and every existing session is dropped (they would otherwise still
 * be valid for up to seven days).
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error("Give a password of at least 10 characters.");
  process.exit(1);
}

const file = path.join(process.cwd(), "data", "cms", "account.json");
const account = JSON.parse(fs.readFileSync(file, "utf8"));

const owner = account.accounts.find((item) => item.role === "owner");
if (!owner) {
  console.error("No owner account in data/cms/account.json.");
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString("hex");
owner.passwordSalt = salt;
owner.passwordHash = crypto.scryptSync(password, salt, 64).toString("hex");
owner.updatedAt = new Date().toISOString();
account.sessions = [];

fs.writeFileSync(file, `${JSON.stringify(account, null, 2)}\n`, "utf8");
console.log(`Password set for ${owner.email}. Sessions cleared.`);
