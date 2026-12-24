import type { Role } from "@/lib/types";

// Shared by proxy.ts, the API client and server actions.

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";
/** Cookies of earlier versions that were readable by browser scripts. */
export const LEGACY_COOKIES = ["user_role", "user_data"];

const root = (process.env.NESTJS_API_URL ?? "http://localhost:4321").replace(
  /\/+$/,
  "",
);
export const API_BASE = root.endsWith("/api") ? root : `${root}/api`;

export interface Tokens {
  access_token: string;
  refresh_token: string;
}

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

export function sessionCookies({ access_token, refresh_token }: Tokens) {
  const day = 60 * 60 * 24;
  return [
    [ACCESS_COOKIE, access_token, cookieOptions(7 * day)],
    [REFRESH_COOKIE, refresh_token, cookieOptions(30 * day)],
  ] as const;
}

/**
 * Reads role and expiry without checking the signature. Only good enough for
 * choosing a page: the API verifies the token on every request.
 */
export function readToken(token: string | undefined) {
  if (!token) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    ) as { role?: string; exp?: number };
    if (payload.role !== "admin" && payload.role !== "center") return null;
    return { role: payload.role as Role, expiresAt: (payload.exp ?? 0) * 1000 };
  } catch {
    return null;
  }
}


type RefreshResult =
  | { status: "ok"; tokens: Tokens }
  | { status: "rejected" }
  | { status: "unavailable" };

async function requestRefresh(refreshToken: string): Promise<RefreshResult> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      const { access_token, refresh_token } = (await res.json()) as Tokens;
      return { status: "ok", tokens: { access_token, refresh_token } };
    }
    return { status: res.status === 401 ? "rejected" : "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}

const refreshes = new Map<string, Promise<RefreshResult>>();

/**
 * Refresh tokens are single use, but a browser sends several requests at once
 * with the same cookie. They share one refresh, and latecomers get the same
 * answer for a minute.
 */
export function refreshOnce(refreshToken: string): Promise<RefreshResult> {
  let refresh = refreshes.get(refreshToken);
  if (!refresh) {
    refresh = requestRefresh(refreshToken);
    refreshes.set(refreshToken, refresh);
    void refresh.then(({ status }) => {
      const forget = () => refreshes.delete(refreshToken);
      if (status === "ok") setTimeout(forget, 60_000);
      else forget();
    });
  }
  return refresh;
}
