import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DemoError, demoRequest, isDemo } from "@/lib/demo";
import { ACCESS_COOKIE, API_BASE } from "@/lib/session";
import type { ActionResult, AuthUser } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function errorMessage(res: Response) {
  if (res.status === 429) return "Too many attempts. Wait a minute and retry.";
  const body = (await res.json().catch(() => null)) as {
    message?: string | string[];
  } | null;
  const message = body?.message;
  if (Array.isArray(message)) return message.join(". ");
  return message || `Request failed (${res.status})`;
}

export async function request<T>(
  method: string,
  path: string,
  { body, token }: { body?: unknown; token?: string } = {},
): Promise<T> {
  if (isDemo) {
    try {
      return demoRequest<T>(method, path, { body, token });
    } catch (error) {
      if (error instanceof DemoError) {
        throw new ApiError(error.status, error.message);
      }
      throw error;
    }
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError(503, "Cannot reach the server. Please try again.");
  }
  if (!res.ok) throw new ApiError(res.status, await errorMessage(res));
  return (await res.json()) as T;
}

/** Calls the API as the signed-in user; an invalid session goes to login. */
async function call<T>(method: string, path: string, body?: unknown) {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");
  try {
    return await request<T>(method, path, { body, token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/auth/expired");
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string) => call<T>("GET", path),
  post: <T>(path: string, body?: unknown) => call<T>("POST", path, body),
  patch: <T>(path: string, body?: unknown) => call<T>("PATCH", path, body),
  delete: <T>(path: string) => call<T>("DELETE", path),
};

/** The signed-in account, loaded once per request. */
export const getCurrentUser = cache(() => api.get<AuthUser>("/auth/me"));

/** Runs an action and turns API errors into a result the form can show. */
export async function toResult<T>(
  run: () => Promise<T>,
): Promise<ActionResult<T>> {
  try {
    return { success: true, data: await run() };
  } catch (error) {
    if (error instanceof ApiError) {
      return { success: false, error: error.message };
    }
    throw error; // includes redirects
  }
}
