import { cookies } from "next/headers";
import { Suspense } from "react";
import { api } from "@/lib/api";
import { ReportsTable } from "@/components/dashboard/reports-table";
import { Spinner } from "@/components/ui/spinner";
import {
  getReportTypesForCenter,
  normalizeReportType,
} from "@/lib/center-scope";
import type {
  AuthUser,
  PaginatedResponse,
  Report,
  ReportUser,
  ReportStatus,
} from "@/lib/types";

const STATUSES: ReportStatus[] = ["Active", "In Progress", "Resolved"];
function singleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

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

function buildReportsPath(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const page = Math.max(1, Number(singleParam(searchParams.page)) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number(singleParam(searchParams.limit)) || 10),
  );
  const status = singleParam(searchParams.status);
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status && STATUSES.includes(status as ReportStatus)) {
    params.set("status", status);
  }

  return `/reports?${params.toString()}`;
}

export default async function CenterReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cookieStore = await cookies();
  const user = JSON.parse(cookieStore.get("user_data")?.value ?? "{}");
  const resolvedSearchParams = await searchParams;
  let centerType = readCenterType(user);

  if (!centerType) {
    const profile = await api.get<AuthUser>("/profile").catch(() => null);
    centerType = profile ? readCenterType(profile) : null;
  }

  const allowedTypes = getReportTypesForCenter(centerType);

  let reports: Report[] = [];
  let users: ReportUser[] = [];
  let total = 0;
  let error: string | null = null;

  try {
    if (allowedTypes.length === 0) {
      throw new Error("Center type is not configured for report filtering");
    }

    const [reportsRes, usersRes] = await Promise.all([
      api.get<PaginatedResponse<Report>>(
        buildReportsPath(resolvedSearchParams),
      ),
      api.get<ReportUser[]>("/users").catch(() => [] as ReportUser[]),
    ]);

    users = Array.isArray(usersRes) ? usersRes : [];
    const isAllowedType = (report: Report) =>
      allowedTypes.includes(normalizeReportType(report.emergencyType) ?? "");
    reports = reportsRes.data
      .filter(isAllowedType)
      .map((report) => ({
        ...report,
        reporter: users.find((user) => user.id === report.userId) ?? undefined,
      }));
    total = reportsRes.data.every(isAllowedType)
      ? reportsRes.total ?? reports.length
      : reports.length;
  } catch (err) {
    error = err instanceof Error ? err.message : "Unable to load reports";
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
          total={total}
          error={error}
          basePath="/center/reports"
          lockedEmergencyTypes={allowedTypes}
        />
      </Suspense>
    </div>
  );
}
