import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";

/**
 * PROXY (called "middleware" before Next.js 16) runs BEFORE every matching request.
 *
 * It does two quick, cheap jobs. It never touches the database, so it can't decide
 * who is really logged in. The real checks are requireUser()/requireAdmin() on
 * the server. This is only a fast first filter.
 *
 * 1. Optimistic redirect: no session cookie at all on /account or /admin? Send the
 *    visitor to log in without rendering anything.
 * 2. CSRF guard for our REST API: a POST/PUT/PATCH/DELETE to /api/... must come from
 *    our own site (Origin header matches). Server Actions get this check from
 *    Next.js automatically; our own route handlers get it here.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = request.cookies.has(SESSION_COOKIE);

  if (pathname.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    // Payment providers call their webhooks from their own servers: those routes
    // verify a signature instead (Lesson 8), so they're exempt here.
    if (!pathname.startsWith("/api/webhooks/")) {
      const origin = request.headers.get("origin");
      const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
      if (!origin || !host || new URL(origin).host !== host) {
        return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 });
      }
    }
    return NextResponse.next();
  }

  if (!hasSession) {
    if (pathname === "/account" || pathname.startsWith("/account/")) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", pathname + search);
      return NextResponse.redirect(login);
    }
    if ((pathname === "/admin" || pathname.startsWith("/admin/")) && pathname !== "/admin/login") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  // Only run where it matters; never on images, CSS or JS files.
  matcher: ["/account/:path*", "/admin/:path*", "/api/:path*"],
};
