import { NextResponse, type NextRequest } from "next/server";
import { decrypt, SESSION_COOKIE } from "@/lib/session";

/**
 * Optimistic auth redirects only (cookie signature check, no database).
 * The real check is requireUser() in every dashboard page and admin action.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = await decrypt(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/dashboard") && !session) {
    return NextResponse.redirect(new URL("/login/", request.nextUrl));
  }
  if (pathname.startsWith("/login") && session) {
    return NextResponse.redirect(new URL("/dashboard/", request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/login", "/login/"],
};
