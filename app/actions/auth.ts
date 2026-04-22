"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { AuthUser } from "@/lib/types";

const API_BASE = (
  process.env.NESTJS_API_URL ?? "http://localhost:3000/api"
).replace(/\/+$/, "");

const COOKIE_OPTS = {
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function loginAction(
  email: string,
  password: string,
): Promise<{ success: false; error: string }> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, platform: "dashboard" }),
    });
  } catch {
    return { success: false, error: "Cannot reach the server. Try again." };
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return {
      success: false,
      error: data.message ?? "Invalid credentials",
    };
  }

  const { access_token, refresh_token, expires_in, user } = await res.json();
  const role = String(user?.role ?? "").toLowerCase();

  if (role !== "admin" && role !== "center") {
    return {
      success: false,
      error: "Your account is not allowed to access this dashboard.",
    };
  }

  const authUser: AuthUser = { ...user, role };
  const maxAge: number = expires_in ?? 60 * 60 * 24 * 7;

  const cookieStore = await cookies();
  cookieStore.set("access_token", access_token, {
    ...COOKIE_OPTS,
    httpOnly: true,
    maxAge,
  });
  cookieStore.set("refresh_token", refresh_token, {
    ...COOKIE_OPTS,
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30,
  });
  cookieStore.set("user_role", role, { ...COOKIE_OPTS, maxAge });
  cookieStore.set("user_data", JSON.stringify(authUser), {
    ...COOKIE_OPTS,
    maxAge,
  });

  redirect(role === "admin" ? "/admin" : "/center");
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (token) {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => {});
  }

  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
  cookieStore.delete("user_role");
  cookieStore.delete("user_data");
}

export async function refreshTokenAction(): Promise<boolean> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;
  if (!refreshToken) return false;

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  if (!res.ok) {
    cookieStore.delete("access_token");
    cookieStore.delete("refresh_token");
    cookieStore.delete("user_role");
    cookieStore.delete("user_data");
    return false;
  }

  const { access_token } = await res.json();
  cookieStore.set("access_token", access_token, {
    ...COOKIE_OPTS,
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 7,
  });
  return true;
}

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value;
}

async function getCurrentUser() {
  const cookieStore = await cookies();
  const userDataStr = cookieStore.get("user_data")?.value;
  if (!userDataStr) return null;

  return JSON.parse(userDataStr) as AuthUser;
}

async function errorFromResponse(res: Response) {
  const data = await res.json().catch(() => undefined);
  if (data && typeof data === "object" && "message" in data) {
    return String(data.message);
  }

  const text = await res.text().catch(() => "");
  return text || `HTTP ${res.status}`;
}

export async function updateAdminProfileAction(
  data: Partial<
    Pick<AuthUser, "email" | "fullName" | "phoneNumber" | "photoUri">
  >,
): Promise<
  { success: true; user?: AuthUser } | { success: false; error?: string }
> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/profile/admin`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    return { success: false, error: await errorFromResponse(res) };
  }

  const user = await res.json().catch(() => undefined);
  const cookieStore = await cookies();
  const userDataStr = cookieStore.get("user_data")?.value;
  const nextUser = {
    ...(userDataStr ? JSON.parse(userDataStr) : {}),
    ...data,
    ...(user ?? {}),
  };

  cookieStore.set("user_data", JSON.stringify(nextUser), {
    ...COOKIE_OPTS,
    maxAge: 60 * 60 * 24 * 7,
  });

  revalidatePath("/admin/profile");
  revalidatePath("/admin");
  return { success: true, user };
}

export async function changePasswordAction(data: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const currentUser = await getCurrentUser();
  if (!currentUser?.email) {
    return { success: false, error: "Unable to verify current account" };
  }

  const verifyRes = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: currentUser.email,
      password: data.currentPassword,
      platform: "dashboard",
    }),
  });

  if (!verifyRes.ok) {
    return { success: false, error: "Current password is incorrect" };
  }

  const res = await fetch(`${API_BASE}/profile/password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ newPassword: data.newPassword }),
  });

  if (!res.ok) {
    return { success: false, error: await errorFromResponse(res) };
  }

  return { success: true };
}

export async function deleteOwnAccountAction(): Promise<{
  success: boolean;
  error?: string;
}> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/profile`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return { success: false, error: await errorFromResponse(res) };
  }

  const cookieStore = await cookies();
  cookieStore.delete("access_token");
  cookieStore.delete("refresh_token");
  cookieStore.delete("user_role");
  cookieStore.delete("user_data");
  return { success: true };
}
