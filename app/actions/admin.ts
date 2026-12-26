"use server";

import { revalidatePath } from "next/cache";
import { api, toResult } from "@/lib/api";
import type { AdminCenter, AdminUser } from "@/lib/types";

const userPath = (id: string) => `/admin/users/${encodeURIComponent(id)}`;
const centerPath = (id: string) => `/admin/centers/${encodeURIComponent(id)}`;

async function run<T>(revalidate: string, action: () => Promise<T>) {
  const result = await toResult(action);
  if (result.success) revalidatePath(revalidate);
  return result;
}

export async function updateUser(
  id: string,
  data: Partial<
    Pick<AdminUser, "email" | "fullName" | "phoneNumber" | "photoUri">
  >,
) {
  return run("/admin/users", () => api.patch<AdminUser>(userPath(id), data));
}

export async function deleteUser(id: string) {
  return run("/admin/users", () => api.delete(userPath(id)));
}

export async function createCenter(data: Record<string, unknown>) {
  return run("/admin/centers", () => api.post("/users/center", data));
}

export async function updateCenter(
  id: string,
  data: Partial<Omit<AdminCenter, "id" | "isActive" | "createdAt">>,
) {
  return run("/admin/centers", () =>
    api.patch<AdminCenter>(centerPath(id), data),
  );
}

export async function toggleCenterActive(id: string, activate: boolean) {
  return run("/admin/centers", () =>
    api.patch(`${centerPath(id)}/${activate ? "activate" : "deactivate"}`),
  );
}

export async function deleteCenter(id: string) {
  return run("/admin/centers", () => api.delete(centerPath(id)));
}
