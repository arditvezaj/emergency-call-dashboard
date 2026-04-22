import { api } from "@/lib/api";
import { AdminStatsCards } from "@/components/admin/admin-stats-cards";
import { ReportsByStatusChart } from "@/components/dashboard/reports-by-status-chart";
import { ReportsChart } from "@/components/dashboard/reports-chart";
import type { AdminStats, Report, PaginatedResponse } from "@/lib/types";

export default async function AdminPage() {
  let stats: AdminStats = {
    totalUsers: 0,
    totalCenters: 0,
    totalReports: 0,
    reportsByStatus: { Active: 0, "In Progress": 0, Resolved: 0 },
  };
  let reportsOverTime: { date: string; count: number }[] = [];

  try {
    const [statsRes, reportsRes] = await Promise.all([
      api.get<AdminStats>("/admin/stats"),
      api.get<PaginatedResponse<Report>>("/admin/reports?limit=100"),
    ]);

    stats = statsRes;

    const reports = reportsRes.data;
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split("T")[0];
    });
    reportsOverTime = last7Days.map((date) => ({
      date,
      count: reports.filter((r) => r.createdAt?.startsWith(date)).length,
    }));
  } catch {
    // render with empty data
  }

  const statusData = Object.entries(stats.reportsByStatus).map(
    ([status, count]) => ({ status, count }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Platform-wide overview across all centers
        </p>
      </div>

      <AdminStatsCards stats={stats} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportsChart data={reportsOverTime} />
        <ReportsByStatusChart data={statusData} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Active",
            value: stats.reportsByStatus.Active,
            color: "text-warning",
            bg: "bg-warning/10",
          },
          {
            label: "In Progress",
            value: stats.reportsByStatus["In Progress"],
            color: "text-chart-3",
            bg: "bg-chart-3/10",
          },
          {
            label: "Resolved",
            value: stats.reportsByStatus.Resolved,
            color: "text-success",
            bg: "bg-success/10",
          },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl ${item.bg} px-5 py-4 flex items-center gap-3`}
          >
            <div>
              <p className={`text-2xl font-bold ${item.color}`}>
                {item.value}
              </p>
              <p className="text-sm text-muted-foreground">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
