import { createClient } from "@/lib/supabase/server";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ReportsChart } from "@/components/dashboard/reports-chart";
import { ReportsByTypeChart } from "@/components/dashboard/reports-by-type-chart";
import { RecentReports } from "@/components/dashboard/recent-reports";
import { ReportsByStatusChart } from "@/components/dashboard/reports-by-status-chart";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch statistics
  const { data: reports, error: reportsError } = await supabase
    .from("reports")
    .select("*")
    .order("createdAt", { ascending: false });

  if (reportsError) console.error("Reports fetch error:", reportsError);

  const allReports = reports || [];

  const stats = {
    totalReports: allReports.length,
    pendingReports: allReports.filter((r) => r.status === "Active").length,
    inProgressReports: allReports.filter((r) => r.status === "In Progress")
      .length,
    resolvedReports: allReports.filter((r) => r.status === "Resolved").length,
    criticalReports: 0,
  };

  // Reports by type
  const reportsByType = allReports.reduce(
    (acc, report) => {
      const key = report.emergencyType || "Other";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const typeData = Object.entries(reportsByType).map(([type, count]) => ({
    type,
    count: Number(count),
  }));

  // Reports by status
  const reportsByStatus = allReports.reduce(
    (acc, report) => {
      acc[report.status] = (acc[report.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const statusData = Object.entries(reportsByStatus).map(([status, count]) => ({
    status,
    count: Number(count),
  }));

  // Reports over time (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split("T")[0];
  });

  const reportsOverTime = last7Days.map((date) => ({
    date,
    count: allReports.filter((r) => r.createdAt?.startsWith(date)).length,
  }));

  const recentReports = allReports.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Overview of emergency reports and response status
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
    </div>
  );
}
