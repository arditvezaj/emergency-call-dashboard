import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = new Set(["/", "/privacy-policy"]);
const AUTH_PREFIXES = ["/login", "/auth"];
const VALID_ROLES = new Set(["admin", "center"]);

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url);
}

function redirectToLoginAndClearSession(request: NextRequest) {
  const response = redirectTo(request, "/login");
  response.cookies.delete("access_token");
  response.cookies.delete("refresh_token");
  response.cookies.delete("user_role");
  response.cookies.delete("user_data");
  return response;
}

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("access_token")?.value;
  const userRole = request.cookies.get("user_role")?.value;
  const hasValidRole = Boolean(userRole && VALID_ROLES.has(userRole));

  const isAuthPath = AUTH_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Allow public and auth paths
  if (PUBLIC_PATHS.has(pathname) || isAuthPath) {
    return NextResponse.next();
  }

  // Unauthenticated — send to login
  if (!accessToken) {
    return redirectTo(request, "/login");
  }

  if (!hasValidRole) {
    return redirectToLoginAndClearSession(request);
  }

  // Redirect legacy /dashboard/* to role-specific dashboard
  if (pathname.startsWith("/dashboard")) {
    return redirectTo(request, userRole === "admin" ? "/admin" : "/center");
  }

  // Role-based route protection
  if (pathname.startsWith("/admin") && userRole !== "admin") {
    return redirectTo(request, "/center");
  }

  if (pathname.startsWith("/center") && userRole !== "center") {
    return redirectTo(request, "/admin");
  }

  return NextResponse.next();
}
