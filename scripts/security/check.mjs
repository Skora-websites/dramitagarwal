/**
 * Security checks that can be run against a running instance.
 *
 *   node scripts/security/check.mjs [origin]
 *
 * Uses unauthorised requests and plain HTTP only. It does not create content,
 * and it does not touch production unless you point it there yourself.
 */

const ORIGIN = process.argv[2] ?? "http://127.0.0.1:3124";
const results = [];

function check(name, pass, detail = "") {
  results.push({ name, pass: Boolean(pass) });
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${pass || !detail ? "" : `\n      → ${detail}`}`);
}

const get = (path, init = {}) =>
  fetch(`${ORIGIN}${path}`, { redirect: "manual", ...init });

/* ---------------------------- access control ----------------------------- */

for (const path of [
  "/admin",
  "/admin/blogs",
  "/admin/settings",
  "/admin/home",
  "/admin/gallery",
  "/admin/services",
  "/admin/testimonials",
  "/admin/videos",
  "/admin/account",
]) {
  const response = await get(path);
  const location = response.headers.get("location") ?? "";
  check(
    `${path} redirects a signed-out request to the login screen`,
    response.status === 307 && location.includes("/admin/login"),
    `${response.status} ${location}`,
  );
}

const forged = await get("/admin/blogs", {
  headers: { cookie: "noc_admin_session=forged.0000" },
});
check(
  "a forged session cookie is rejected",
  forged.status === 307,
  `${forged.status}`,
);

const anonymousAdminPage = await get("/admin/login");
check("the login page is reachable without a session", anonymousAdminPage.status === 200);
check(
  "the login page is noindex",
  (await anonymousAdminPage.text()).includes("noindex"),
);

/* ------------------------------- headers -------------------------------- */

const home = await get("/");
const headers = home.headers;
check("public pages are served over the app", home.status === 200);
check("X-Content-Type-Options: nosniff", headers.get("x-content-type-options") === "nosniff");
check("X-Frame-Options: DENY", headers.get("x-frame-options") === "DENY");
check(
  "Referrer-Policy is set",
  (headers.get("referrer-policy") ?? "").includes("strict-origin"),
);
check(
  "Permissions-Policy is set",
  (headers.get("permissions-policy") ?? "").includes("camera=()"),
);
check(
  "Strict-Transport-Security is set",
  (headers.get("strict-transport-security") ?? "").includes("max-age"),
);
check(
  "X-Powered-By is not disclosed",
  !headers.get("x-powered-by"),
);
check(
  "Cross-Origin-Opener-Policy is set",
  Boolean(headers.get("cross-origin-opener-policy")),
);

const adminHeaders = (await get("/admin/login")).headers;
check(
  "admin responses carry X-Robots-Tag: noindex",
  (adminHeaders.get("x-robots-tag") ?? "").includes("noindex"),
);

/* ----------------------------- not exposed ------------------------------ */

for (const path of [
  "/data/cms/account.json",
  "/data/cms/blogs.json",
  "/.env",
  "/.env.local",
  "/package.json",
  "/node_modules/next/package.json",
  "/.git/config",
]) {
  const response = await get(path);
  check(`${path} is not served`, response.status === 404, `${response.status}`);
}

/* ---------------------------- login behaviour --------------------------- */

const loginResponse = await fetch(`${ORIGIN}/admin/login`);
const loginHtml = await loginResponse.text();
check(
  "the login form does not echo a database or stack error",
  !/at [A-Za-z0-9_]+ \(.*:\d+:\d+\)/.test(loginHtml),
);

const failed = await fetch(`${ORIGIN}/admin/login`, {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: "email=x@example.com&password=wrong",
});
check(
  "a POST to the login page does not create a session cookie",
  !(failed.headers.get("set-cookie") ?? "").includes("noc_admin_session"),
  `${failed.status}`,
);

/* --------------------------------- 404 ---------------------------------- */

const missing = await get("/this-page-should-not-exist");
check("unknown routes return 404", missing.status === 404, `${missing.status}`);

const failedCount = results.filter((row) => !row.pass).length;
console.log(`\n${results.length - failedCount}/${results.length} checks passed`);
process.exit(failedCount ? 1 : 0);
