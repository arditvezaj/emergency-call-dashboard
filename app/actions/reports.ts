"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const API_BASE = (
  process.env.NESTJS_API_URL ?? "http://localhost:3000/api"
).replace(/\/+$/, "");

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value;
}

export async function updateReportStatus(
  reportId: string,
  status: string,
  note?: string | null,
): Promise<{ success: boolean; error?: string; report?: unknown }> {
  const token = await getToken();
  if (!token) return { success: false, error: "Not authenticated" };

  const body: Record<string, unknown> = { status };
  if (note !== undefined) body.note = note;

  const res = await fetch(`${API_BASE}/reports/${reportId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    return { success: false, error: text || `HTTP ${res.status}` };
  }

  const report = await res.json().catch(() => undefined);
  revalidatePath("/center");
  revalidatePath("/center/reports");

  return { success: true, report };
}
