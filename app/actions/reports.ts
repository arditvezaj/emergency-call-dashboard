"use server";

import { revalidatePath } from "next/cache";
import { api, toResult } from "@/lib/api";
import type {
  AdminCenter,
  Notification,
  Paginated,
  Report,
  ReportDetails,
  ReportStatus,
  Severity,
} from "@/lib/types";

const reportPath = (id: string) => `/reports/${encodeURIComponent(id)}`;

function revalidateReports() {
  revalidatePath("/center", "layout");
  revalidatePath("/admin", "layout");
}

export async function getReport(id: string) {
  return toResult(
    async () => (await api.get<{ data: ReportDetails }>(reportPath(id))).data,
  );
}

export async function updateReport(
  id: string,
  changes: { status?: ReportStatus; severity?: Severity; note?: string },
) {
  const result = await toResult(
    async () =>
      (await api.patch<{ data: Report }>(reportPath(id), changes)).data,
  );
  if (result.success) revalidateReports();
  return result;
}

export async function assignReport(id: string, centerId: string) {
  const result = await toResult(
    async () =>
      (
        await api.patch<{ data: Report }>(`${reportPath(id)}/assign`, {
          centerId,
        })
      ).data,
  );
  if (result.success) revalidateReports();
  return result;
}

export async function deleteReport(id: string) {
  const result = await toResult(() => api.delete(reportPath(id)));
  if (result.success) revalidateReports();
  return result;
}

/** Centers a report can be assigned to (admins only). */
export async function getActiveCenters() {
  return toResult(async () => {
    const centers: AdminCenter[] = [];
    for (let page = 1; ; page++) {
      const { data, total } = await api.get<Paginated<AdminCenter>>(
        `/admin/centers?limit=100&page=${page}`,
      );
      centers.push(...data);
      if (data.length === 0 || centers.length >= total) break;
    }
    return centers.filter((center) => center.isActive);
  });
}

export async function getNotifications() {
  return toResult(async () => {
    const [list, unread] = await Promise.all([
      api.get<{ data: Notification[] }>("/notifications"),
      api.get<{ data: { count: number } }>("/notifications/unread-count"),
    ]);
    return { items: list.data, unread: unread.data.count };
  });
}

export async function markNotificationRead(id: string) {
  return toResult(() =>
    api.patch(`/notifications/${encodeURIComponent(id)}/read`),
  );
}

export async function markAllNotificationsRead() {
  return toResult(() => api.patch("/notifications/read-all"));
}
