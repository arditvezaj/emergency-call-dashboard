import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { api } from "@/lib/api";
import { AdminStatsCards } from "@/components/admin/admin-stats-cards";
import { RecentReports } from "@/components/dashboard/recent-reports";
import { ReportCharts } from "@/components/dashboard/report-charts";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { LocalTime } from "@/components/local-time";
import { SeverityBadge } from "@/components/reports/badges";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminStats, Paginated, Report, ReportStats } from "@/lib/types";

export default async function AdminPage() {
  const [platform, { data: stats }, { data: recent }, unassigned] =
    await Promise.all([
      api.get<AdminStats>("/admin/stats"),
      api.get<{ data: ReportStats }>("/reports/stats?days=7"),
      api.get<Paginated<Report>>("/reports?limit=5"),
      api.get<Paginated<Report>>(
        "/reports?unassigned=true&status=Active&limit=5",
      ),
    ]);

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

      {unassigned.total > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg text-destructive">
              <TriangleAlert className="h-5 w-5" />
              Unassigned reports ({unassigned.total})
            </CardTitle>
            <Button size="sm" variant="destructive" asChild>
              <Link href="/admin/reports?unassigned=true&status=Active">
                View all
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            <p className="pb-2 text-sm">
              No center is handling these. Open one to assign it.
            </p>
            {unassigned.data.map((report) => (
              <Link
                key={report.id}
                href={`/admin/reports?id=${report.id}`}
                className="flex items-center gap-3 rounded-lg p-2 text-sm hover:bg-background"
              >
                <span className="font-medium">{report.emergencyType}</span>
                <SeverityBadge severity={report.severity} />
                <span className="min-w-0 flex-1 truncate text-muted-foreground">
                  {report.locationAddress}
                </span>
                <LocalTime value={report.createdAt} pattern="relative" />
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      <StatsCards stats={stats} />
      <AdminStatsCards stats={platform} />
      <ReportCharts stats={stats}>
        <RecentReports reports={recent} reportsPath="/admin/reports" />
      </ReportCharts>
    </div>
  );
}
