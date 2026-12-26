import { api, getCurrentUser } from "@/lib/api";
import { RecentReports } from "@/components/dashboard/recent-reports";
import { ReportCharts } from "@/components/dashboard/report-charts";
import { StatsCards } from "@/components/dashboard/stats-cards";
import type { Paginated, Report, ReportStats } from "@/lib/types";

export default async function CenterPage() {
  const [user, { data: stats }, { data: recent }] = await Promise.all([
    getCurrentUser(),
    api.get<{ data: ReportStats }>("/reports/stats?days=7"),
    api.get<Paginated<Report>>("/reports?limit=5"),
  ]);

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
      <ReportCharts stats={stats}>
        <RecentReports reports={recent} reportsPath="/center/reports" />
      </ReportCharts>
    </div>
  );
}
