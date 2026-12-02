import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE, verifySessionCookie } from "@/lib/admin/session-token";

/**
 * Optimistic gate for the admin area only.
 *
 * Runs on the Node runtime, so it can verify the cookie signature against the
 * session store before a page is even rendered. It is still not the
 * authorization boundary: every page and every Server Action re-checks the
 * session, because an action is reachable by direct POST.
 */

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) return NextResponse.next();
  if (pathname === "/admin/login") return NextResponse.next();

  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const sessionId = verifySessionCookie(cookie);
  if (!sessionId) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login, { status: 307 });
  }

  const response = NextResponse.next();
  // Drafts and settings should never sit in a shared cache or an iframe.
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "same-origin");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
