"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { AdminCenter, AdminUser, ReportStatus } from "@/lib/types";

const API_BASE = (
  process.env.NESTJS_API_URL ?? "http://localhost:3000/api"
).replace(/\/+$/, "");

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value;
}

export async function updateUser(
  userId: string,
  data: Partial<
    Pick<AdminUser, "email" | "fullName" | "phoneNumber" | "photoUri">
  >,
): Promise<{ success: true; user?: AdminUser } | { success: false; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.message || `HTTP ${res.status}` };
  }

  const user = await res.json().catch(() => undefined);
  revalidatePath("/admin/users");
  return { success: true, user };
}

export async function deleteUser(
  userId: string,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/users/${userId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleCenterActive(
  centerId: string,
  activate: boolean,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const endpoint = activate
    ? `${API_BASE}/admin/centers/${centerId}/activate`
    : `${API_BASE}/admin/centers/${centerId}/deactivate`;

  const res = await fetch(endpoint, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/centers");
  return { success: true };
}

export async function deleteCenter(
  centerId: string,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/centers/${centerId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/centers");
  return { success: true };
}

export async function updateCenter(
  centerId: string,
  data: Partial<
    Pick<
      AdminCenter,
      | "email"
      | "centerName"
      | "centerType"
      | "locationAddress"
      | "latitude"
      | "longitude"
      | "phoneNumber"
      | "logoUri"
    >
  >,
): Promise<
  { success: true; center?: AdminCenter } | { success: false; error?: string }
> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/centers/${centerId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.message || `HTTP ${res.status}` };
  }

  const center = await res.json().catch(() => undefined);
  revalidatePath("/admin/centers");
  return { success: true, center };
}

export async function createCenter(
  data: Record<string, unknown>,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/users/center`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.message || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/centers");
  return { success: true };
}

export async function updateAdminReport(
  reportId: string,
  data: { status: ReportStatus; note?: string | null },
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/reports/${reportId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.message || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  return { success: true };
}

export async function deleteAdminReport(
  reportId: string,
): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const res = await fetch(`${API_BASE}/admin/reports/${reportId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    return { success: false, error: data.message || `HTTP ${res.status}` };
  }

  revalidatePath("/admin/reports");
  revalidatePath("/admin");
  return { success: true };
}
