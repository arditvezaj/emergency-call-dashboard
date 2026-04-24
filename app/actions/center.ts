"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { Notification, Report } from "@/lib/types";

const API_BASE = (
  process.env.NESTJS_API_URL ?? "http://localhost:3000/api"
).replace(/\/+$/, "");

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value;
}

export async function updateCenterProfile(
  data: Record<string, unknown>,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/profile/center`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }

  // Patch the user_data cookie so the shell reflects the update immediately
  const cookieStore = await cookies();
  const userDataStr = cookieStore.get("user_data")?.value;
  if (userDataStr) {
    const userData = JSON.parse(userDataStr);
    cookieStore.set("user_data", JSON.stringify({ ...userData, ...data }), {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  revalidatePath("/center/profile");
  return { success: true };
}

export async function markNotificationRead(
  notificationId: string,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(
    `${API_BASE}/notifications/${notificationId}/read`,
    {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    },
  );

  if (!res.ok) {
    return { success: false, error: `HTTP ${res.status}` };
  }

  return { success: true };
}

export async function getCenterNotifications(): Promise<Notification[]> {
  const token = await getToken();
  if (!token) return [];

  const res = await fetch(`${API_BASE}/notifications`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    return [];
  }

  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}

export async function getCenterReport(
  reportId: string,
): Promise<Report | null> {
  const token = await getToken();
  if (!token) return null;

  const res = await fetch(`${API_BASE}/reports/${reportId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!data) return null;

  if (data && typeof data === "object" && "data" in data) {
    return data.data as Report;
  }

  return data as Report;
}
