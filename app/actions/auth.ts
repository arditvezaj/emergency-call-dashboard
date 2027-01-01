"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { demoTokens, isDemo } from "@/lib/demo";
import { ApiError, api, getCurrentUser, request, toResult } from "@/lib/api";
import {
  ACCESS_COOKIE,
  LEGACY_COOKIES,
  REFRESH_COOKIE,
  sessionCookies,
  type Tokens,
} from "@/lib/session";
import { homeFor } from "@/lib/session-client";
import type { AuthUser, Role } from "@/lib/types";

const signIn = (email: string, password: string) =>
  request<Tokens & { user: AuthUser }>("POST", "/auth/login", {
    body: { email, password, platform: "dashboard" },
  });

async function saveSession(tokens: Tokens) {
  const store = await cookies();
  for (const [name, value, options] of sessionCookies(tokens)) {
    store.set(name, value, options);
  }
  for (const name of LEGACY_COOKIES) store.delete(name);
}

async function clearSession() {
  const store = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE, ...LEGACY_COOKIES]) {
    store.delete(name);
  }
}

export async function loginAction(email: string, password: string) {
  const result = await toResult(() => signIn(email, password));
  if (!result.success) return result;

  await saveSession(result.data);
  redirect(homeFor(result.data.user.role));
}

/** Sample-data mode only: opens the dashboard without an account. */
export async function openDemoAction(role: Role) {
  if (!isDemo || (role !== "admin" && role !== "center")) return;
  const store = await cookies();
  store.delete(REFRESH_COOKIE);
  const [[name, value, options]] = sessionCookies(demoTokens(role));
  store.set(name, value, options);
  redirect(homeFor(role));
}

export async function logoutAction() {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  try {
    if (token) await request("POST", "/auth/logout", { token });
  } catch (error) {
    // Signing out on this device must work even when the API is down
    if (!(error instanceof ApiError)) throw error;
  }
  await clearSession();
}

export async function updateAdminProfileAction(
  data: Partial<
    Pick<AuthUser, "email" | "fullName" | "phoneNumber" | "photoUri">
  >,
) {
  const result = await toResult(() =>
    api.patch<AuthUser>("/profile/admin", data),
  );
  if (result.success) revalidatePath("/admin", "layout");
  return result;
}

export async function updateCenterProfileAction(data: Partial<AuthUser>) {
  const result = await toResult(() =>
    api.patch<AuthUser>("/profile/center", data),
  );
  if (result.success) revalidatePath("/center", "layout");
  return result;
}

export async function changePasswordAction(data: {
  currentPassword: string;
  newPassword: string;
}) {
  return toResult(async () => {
    const { email } = await getCurrentUser();
    await api.patch("/profile/password", data);
    // The API ended all sessions, this one included, so start a new one
    await saveSession(await signIn(email, data.newPassword));
    return null;
  });
}

export async function deleteOwnAccountAction() {
  const result = await toResult(() => api.delete("/profile"));
  if (result.success) await clearSession();
  return result;
}
