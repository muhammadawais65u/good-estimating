import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";

/**
 * Clears the session cookie and returns to the login page. Used when an
 * account is removed or deactivated while its session is still valid.
 */
export function GET(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/login/?signedout=1", request.nextUrl));
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
