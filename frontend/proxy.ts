import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const sessionCookieName = process.env.SESSION_COOKIE_NAME || "giniv_session";

const protectedPrefixes = [
  "/feed",
  "/create",
  "/saved",
  "/notifications",
  "/profile",
  "/settings",
];

const authPages = ["/sign-in", "/sign-up"];

export function proxy(request: NextRequest) {
  const token = request.cookies.get(sessionCookieName)?.value;
  const { pathname, search } = request.nextUrl;

  const isProtectedRoute = protectedPrefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthRoute = authPages.includes(pathname);

  if (isProtectedRoute && !token) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
  }

  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/feed", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/feed/:path*",
    "/create/:path*",
    "/saved/:path*",
    "/notifications/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/sign-in",
    "/sign-up",
  ],
};
