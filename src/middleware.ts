import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isDashboardRoute = req.nextUrl.pathname.startsWith("/dashboard");
  const isFuelTypesRoute = req.nextUrl.pathname.startsWith("/fuel-types");
  const isEntriesRoute = req.nextUrl.pathname.startsWith("/entries");
  const isCalendarRoute = req.nextUrl.pathname.startsWith("/calendar");
  const isProfileRoute = req.nextUrl.pathname.startsWith("/profile");
  const isApiRoute = req.nextUrl.pathname.startsWith("/api/");

  const isProtectedRoute =
    isDashboardRoute ||
    isFuelTypesRoute ||
    isEntriesRoute ||
    isCalendarRoute ||
    isProfileRoute;

  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && (req.nextUrl.pathname === "/login" || req.nextUrl.pathname === "/register")) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|logo.svg|next.svg|vercel.svg).*)",
  ],
};
