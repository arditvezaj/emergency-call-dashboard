import { cookies } from "next/headers";
import { Suspense } from "react";
import { api } from "@/lib/api";
import { ReportsTable } from "@/components/dashboard/reports-table";
import { Spinner } from "@/components/ui/spinner";
import {
  appendReportTypesToPath,
  filterReportsForCenter,
} from "@/lib/center-scope";
import type { Report, ReportUser, PaginatedResponse } from "@/lib/types";

export default async function CenterReportsPage() {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get("user_data")?.value ?? "{}");
  const centerType = user.centerType ?? null;

  let reports: Report[] = [];
  let users: ReportUser[] = [];

  try {
    const [reportsRes, usersRes] = await Promise.all([
      api.get<PaginatedResponse<Report>>(
        appendReportTypesToPath("/reports?limit=100", centerType),
      ),
      api.get<ReportUser[]>("/users").catch(() => [] as ReportUser[]),
    ]);

    console.log(reportsRes);
    

    users = Array.isArray(usersRes) ? usersRes : [];
    reports = filterReportsForCenter(reportsRes.data, centerType).map(
      (report) => ({
        ...report,
        reporter: users.find((user) => user.id === report.userId) ?? undefined,
      }),
    );
  } catch {
    // render empty
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Reports
        </h1>
        <p className="text-muted-foreground">
          Manage and respond to emergency reports
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-20">
            <Spinner className="w-8 h-8" />
          </div>
        }
      >
        <ReportsTable
          reports={reports}
          users={users}
          centerId=""
          centerType={centerType}
          basePath="/center/reports"
        />
      </Suspense>
    </div>
  );
}
