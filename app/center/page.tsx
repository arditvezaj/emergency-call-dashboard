import { cookies } from "next/headers";
import { api } from "@/lib/api";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ReportsChart } from "@/components/dashboard/reports-chart";
import { ReportsByTypeChart } from "@/components/dashboard/reports-by-type-chart";
import { ReportsByStatusChart } from "@/components/dashboard/reports-by-status-chart";
import { RecentReports } from "@/components/dashboard/recent-reports";
import {
  appendReportTypesToPath,
  filterNotificationsForCenter,
  filterReportsForCenter,
  getReportTypesForCenter,
  isReportInCenterScope,
  REPORT_TYPE_LABELS,
} from "@/lib/center-scope";
import type { Report, Notification, PaginatedResponse } from "@/lib/types";

export default async function CenterPage() {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get("user_data")?.value ?? "{}");

  let reports: Report[] = [];
  let notifications: Notification[] = [];
  let activeCount = 0;
  let inProgressCount = 0;
  let resolvedCount = 0;
  const centerType = user.centerType ?? null;

  try {
    const [activeRes, inProgressRes, resolvedRes, reportsRes, notifRes] =
      await Promise.all([
        api.get<PaginatedResponse<Report>>(
          appendReportTypesToPath("/reports?status=Active&limit=100", centerType),
        ),
        api.get<PaginatedResponse<Report>>(
          appendReportTypesToPath(
            "/reports?status=In%20Progress&limit=100",
            centerType,
          ),
        ),
        api.get<PaginatedResponse<Report>>(
          appendReportTypesToPath(
            "/reports?status=Resolved&limit=100",
            centerType,
          ),
        ),
        api.get<PaginatedResponse<Report>>(
          appendReportTypesToPath("/reports?limit=100", centerType),
        ),
        api.get<Notification[]>(
          appendReportTypesToPath("/notifications", centerType),
        ),
      ]);

    const activeReports = filterReportsForCenter(activeRes.data, centerType);
    const inProgressReports = filterReportsForCenter(
      inProgressRes.data,
      centerType,
    );
    const resolvedReports = filterReportsForCenter(resolvedRes.data, centerType);

    activeCount = activeRes.data.every((report) =>
      isReportInCenterScope(report, centerType),
    )
      ? activeRes.total
      : activeReports.length;
    inProgressCount = inProgressRes.data.every((report) =>
      isReportInCenterScope(report, centerType),
    )
      ? inProgressRes.total
      : inProgressReports.length;
    resolvedCount = resolvedRes.data.every((report) =>
      isReportInCenterScope(report, centerType),
    )
      ? resolvedRes.total
      : resolvedReports.length;
    reports = filterReportsForCenter(reportsRes.data, centerType).slice(0, 20);
    notifications = Array.isArray(notifRes)
      ? filterNotificationsForCenter(notifRes, centerType)
      : [];
  } catch {
    // API unreachable — render with empty data
  }

  const stats = {
    totalReports: activeCount + inProgressCount + resolvedCount,
    pendingReports: activeCount,
    inProgressReports: inProgressCount,
    resolvedReports: resolvedCount,
    criticalReports: 0,
  };

  // Reports by type
  const typeMap = reports.reduce<Record<string, number>>((acc, r) => {
    const key = r.emergencyType?.toLowerCase() ?? "other";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const typeData = getReportTypesForCenter(centerType).map((type) => ({
    type: REPORT_TYPE_LABELS[type] ?? type,
    count: typeMap[type] ?? 0,
  }));

  // Reports by status
  const statusMap = reports.reduce<Record<string, number>>((acc, r) => {
    acc[r.status] = (acc[r.status] ?? 0) + 1;
    return acc;
  }, {});
  const statusData = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  // Reports over last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });
  const reportsOverTime = last7Days.map((date) => ({
    date,
    count: reports.filter((r) => r.createdAt?.startsWith(date)).length,
  }));

  const recentReports = reports.slice(0, 5);
  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          {user.centerName ?? "Emergency Center"} — overview and recent activity
        </p>
      </div>

      <StatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportsChart data={reportsOverTime} />
        <ReportsByTypeChart data={typeData} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentReports reports={recentReports} />
        </div>
        <ReportsByStatusChart data={statusData} />
      </div>

      {recentNotifications.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">Recent Notifications</h2>
          <div className="space-y-2">
            {recentNotifications.map((n) => (
              <div
                key={n.id}
                className={`flex items-start gap-3 p-4 rounded-lg border ${
                  !(n.is_read || n.isRead)
                    ? "bg-primary/5 border-primary/20"
                    : "border-border"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {n.message}
                  </p>
                </div>
                {!(n.is_read || n.isRead) && (
                  <div className="shrink-0 w-2 h-2 rounded-full bg-primary mt-1.5" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
