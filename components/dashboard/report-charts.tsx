import type { ReactNode } from "react";
import type { ReportStats } from "@/lib/types";
import { ReportsByStatusChart } from "./reports-by-status-chart";
import { ReportsByTypeChart } from "./reports-by-type-chart";
import { ReportsChart } from "./reports-chart";

/** Charts for a stats response; `children` sits beside the status chart. */
export function ReportCharts({
  stats,
  children,
}: {
  stats: ReportStats;
  children: ReactNode;
}) {
  const entries = (counts: Record<string, number>) =>
    Object.entries(counts).filter(([, count]) => count > 0);

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <ReportsChart data={stats.byDay} />
        <ReportsByTypeChart
          data={entries(stats.byType).map(([type, count]) => ({ type, count }))}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">{children}</div>
        <ReportsByStatusChart
          data={entries(stats.byStatus).map(([status, count]) => ({
            status,
            count,
          }))}
        />
      </div>
    </>
  );
}
