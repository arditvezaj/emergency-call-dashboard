import { cookies } from "next/headers";
import { api } from "@/lib/api";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ReportsChart } from "@/components/dashboard/reports-chart";
import { ReportsByTypeChart } from "@/components/dashboard/reports-by-type-chart";
import { ReportsByStatusChart } from "@/components/dashboard/reports-by-status-chart";
import { RecentReports } from "@/components/dashboard/recent-reports";
import {
  getReportTypesForCenter,
  normalizeReportType,
  REPORT_TYPE_LABELS,
} from "@/lib/center-scope";
import type {
  AuthUser,
  Notification,
  PaginatedResponse,
  Report,
} from "@/lib/types";

const EMERGENCY_TYPES = [
  "Car Crash",
  "Medical",
  "Fire",
  "Violence",
  "Rescue",
  "Other",
];

function readCenterType(user: {
  centerType?: unknown;
  center_type?: unknown;
}) {
  return typeof user.centerType === "string"
    ? user.centerType
    : typeof user.center_type === "string"
      ? user.center_type
      : null;
}

export default async function CenterPage() {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get("user_data")?.value ?? "{}");

  let reports: Report[] = [];
  let notifications: Notification[] = [];
  let activeCount = 0;
  let inProgressCount = 0;
  let resolvedCount = 0;
  let centerType = readCenterType(user);

  if (!centerType) {
    const profile = await api.get<AuthUser>("/profile").catch(() => null);
    centerType = profile ? readCenterType(profile) : null;
  }

  const reportTypes = getReportTypesForCenter(centerType);

  try {
    if (reportTypes.length === 0) {
      throw new Error("Center type is not configured for report filtering");
    }

    const [activeRes, inProgressRes, resolvedRes, reportsRes, notifRes] =
      await Promise.all([
        api.get<PaginatedResponse<Report>>("/reports?status=Active&limit=100"),
        api.get<PaginatedResponse<Report>>(
          "/reports?status=In%20Progress&limit=100",
        ),
        api.get<PaginatedResponse<Report>>(
          "/reports?status=Resolved&limit=100",
        ),
        api.get<PaginatedResponse<Report>>("/reports?limit=100"),
        api.get<Notification[]>("/notifications"),
      ]);

    const isAllowedType = (report: Report) =>
      reportTypes.includes(normalizeReportType(report.emergencyType) ?? "");
    const activeReports = activeRes.data.filter(isAllowedType);
    const inProgressReports = inProgressRes.data.filter(isAllowedType);
    const resolvedReports = resolvedRes.data.filter(isAllowedType);

    activeCount = activeRes.data.every(isAllowedType)
      ? activeRes.total ?? activeReports.length
      : activeReports.length;
    inProgressCount = inProgressRes.data.every(isAllowedType)
      ? inProgressRes.total ?? inProgressReports.length
      : inProgressReports.length;
    resolvedCount = resolvedRes.data.every(isAllowedType)
      ? resolvedRes.total ?? resolvedReports.length
      : resolvedReports.length;
    reports = reportsRes.data.filter(isAllowedType).slice(0, 20);
    notifications = Array.isArray(notifRes) ? notifRes : [];
  } catch {
    // API unreachable - render with empty data
  }

  const stats = {
    totalReports: activeCount + inProgressCount + resolvedCount,
    pendingReports: activeCount,
    inProgressReports: inProgressCount,
    resolvedReports: resolvedCount,
    criticalReports: 0,
  };

  const typeMap = reports.reduce<Record<string, number>>((acc, report) => {
    const key = normalizeReportType(report.emergencyType) ?? "other";
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});
  const typeData =
    reportTypes.length > 0
      ? reportTypes.map((reportType) => ({
          type: REPORT_TYPE_LABELS[reportType] ?? reportType,
          count: typeMap[reportType] ?? 0,
        }))
      : EMERGENCY_TYPES.map((type) => ({
          type,
          count: typeMap[normalizeReportType(type) ?? type.toLowerCase()] ?? 0,
        }));

  const statusMap = reports.reduce<Record<string, number>>((acc, report) => {
    acc[report.status] = (acc[report.status] ?? 0) + 1;
    return acc;
  }, {});
  const statusData = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });
  const reportsOverTime = last7Days.map((date) => ({
    date,
    count: reports.filter((report) => report.createdAt?.startsWith(date))
      .length,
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
          {user.centerName ?? "Emergency Center"} - overview and recent activity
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
          <h2 className="mb-3 text-lg font-semibold">Recent Notifications</h2>
          <div className="space-y-2">
            {recentNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start gap-3 rounded-lg border p-4 ${
                  !(notification.is_read || notification.isRead)
                    ? "border-primary/20 bg-primary/5"
                    : "border-border"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{notification.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {notification.message}
                  </p>
                </div>
                {!(notification.is_read || notification.isRead) && (
                  <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
