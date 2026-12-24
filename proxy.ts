import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  readToken,
  refreshOnce,
  sessionCookies,
  type Tokens,
} from "@/lib/session";
import { homeFor } from "@/lib/session-client";

const PUBLIC_PATHS = new Set(["/", "/privacy-policy", "/auth/expired"]);
const REFRESH_BEFORE_MS = 24 * 60 * 60 * 1000;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();

  let session = readToken(request.cookies.get(ACCESS_COOKIE)?.value);
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  let newTokens: Tokens | null = null;

  // Refresh a day early: if it fails, the current token still works
  const remaining = session ? session.expiresAt - Date.now() : 0;
  if (refreshToken && remaining < REFRESH_BEFORE_MS) {
    const result = await refreshOnce(refreshToken);
    if (result.status === "ok") {
      newTokens = result.tokens;
      session = readToken(newTokens.access_token);
    }
  }
  if (session && session.expiresAt <= Date.now()) session = null;

  const withCookies = (response: NextResponse) => {
    if (newTokens) {
      for (const [name, value, options] of sessionCookies(newTokens)) {
        response.cookies.set(name, value, options);
      }
    }
    return response;
  };
  const redirectTo = (path: string) =>
    withCookies(NextResponse.redirect(new URL(path, request.url)));

  if (pathname === "/login") {
    return session ? redirectTo(homeFor(session.role)) : NextResponse.next();
  }

  if (!session) {
    return pathname.startsWith("/api/")
      ? NextResponse.json({ message: "Not signed in" }, { status: 401 })
      : redirectTo("/login");
  }

  // "/center" for admins, "/admin" for centers and the old "/dashboard"
  const home = homeFor(session.role);
  const isArea = /^\/(admin|center|dashboard)(\/|$)/.test(pathname);
  if (isArea && pathname !== home && !pathname.startsWith(`${home}/`)) {
    return redirectTo(home);
  }

  // Let this very request use the new tokens too
  if (newTokens) {
    for (const [name, value] of sessionCookies(newTokens)) {
      request.cookies.set(name, value);
    }
    const headers = new Headers(request.headers);
    headers.set("cookie", request.cookies.toString());
    return withCookies(NextResponse.next({ request: { headers } }));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
