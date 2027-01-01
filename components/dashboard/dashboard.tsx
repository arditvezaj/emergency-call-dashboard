import type { ReactNode } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { api } from "@/lib/api";
import { byUrgency } from "@/lib/report-utils";
import type { Paginated, Report, ReportStats, Role } from "@/lib/types";
import { KeyNumbers } from "./key-numbers";
import { OpenReports } from "./open-reports";
import { ReportsByType } from "./reports-by-type";
import { ReportsPerDay } from "./reports-per-day";
import { ResolvedReports } from "./resolved-reports";

const list = (query: Record<string, string>) =>
  api.get<Paginated<Report>>(`/reports?${new URLSearchParams(query)}`);

/** The start page of both areas; the API limits centers to their own reports. */
export async function Dashboard({
  role,
  scope,
  aside,
}: {
  role: Role;
  /** Whose reports these are. */
  scope: string;
  aside?: ReactNode;
}) {
  const [{ data: stats }, active, inProgress, resolved] = await Promise.all([
    api.get<{ data: ReportStats }>("/reports/stats?days=7"),
    list({ status: "Active", limit: "100" }),
    list({ status: "In Progress", limit: "100" }),
    list({ status: "Resolved", limit: "5" }),
  ]);
  const area = `/${role}` as const;
  const open = [...active.data, ...inProgress.data].sort(byUrgency);
  const unassigned = open.filter((report) => !report.centerId).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">
            {situation(active.total, inProgress.total)}
          </h1>
          <p className="mt-1 text-muted-foreground">{scope}</p>
          {role === "admin" && unassigned > 0 && (
            <Link
              href="/admin/reports?unassigned=true"
              className="mt-2 inline-flex items-center gap-2 rounded-sm text-sm font-medium text-destructive underline-offset-4 dark:text-red-400 hover:underline"
            >
              <TriangleAlert aria-hidden className="h-4 w-4" />
              {unassigned === 1
                ? "1 open report has no center. Assign it"
                : `${unassigned} open reports have no center. Assign them`}
            </Link>
          )}
        </div>
        {aside}
      </div>
      <OpenReports
        reports={open}
        total={active.total + inProgress.total}
        area={area}
      />
      <KeyNumbers stats={stats} reportsPath={`${area}/reports`} />
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <ReportsPerDay stats={stats} />
        <ReportsByType stats={stats} />
        <div className="grid min-w-0 lg:max-xl:col-span-2">
          <ResolvedReports
            reports={resolved.data}
            reportsPath={`${area}/reports`}
          />
        </div>
      </div>
    </div>
  );
}

function situation(waiting: number, handled: number) {
  if (waiting === 1) return "1 emergency is waiting for a response";
  if (waiting > 1) return `${waiting} emergencies are waiting for a response`;
  if (handled === 1) return "The open emergency is being handled";
  if (handled > 1) return `All ${handled} open emergencies are being handled`;
  return "No open emergencies";
}
