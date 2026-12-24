import { api } from "@/lib/api";
import {
  EMERGENCY_TYPES,
  SEVERITIES,
  STATUSES,
} from "@/lib/report-utils";
import type { Paginated, Report, Role } from "@/lib/types";
import { ReportsTable } from "./reports-table";

export type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

const OPEN = ["Active", "In Progress"];

/** The reports list for both areas; the API limits centers to their own. */
export async function ReportsPage({
  role,
  searchParams,
}: {
  role: Role;
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const pick = (key: string, allowed: string[]) => {
    const value = params[key];
    return typeof value === "string" && allowed.includes(value) ? value : null;
  };

  const query = new URLSearchParams({
    page: String(Math.max(1, Math.floor(Number(params.page)) || 1)),
    limit: "20",
  });
  const filters = {
    status: pick("status", STATUSES),
    severity: pick("severity", SEVERITIES),
    emergencyType: pick("type", EMERGENCY_TYPES),
    unassigned: role === "admin" ? pick("unassigned", ["true"]) : null,
  };
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value);
  }

  const [result, ...critical] = await Promise.all([
    api.get<Paginated<Report>>(`/reports?${query}`),
    ...OPEN.map((status) =>
      api.get<Paginated<Report>>(
        `/reports?${new URLSearchParams({ status, severity: "critical", limit: "100" })}`,
      ),
    ),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Reports
        </h1>
        <p className="text-muted-foreground">
          {role === "admin"
            ? "All emergency reports across every center"
            : "Manage and respond to emergency reports"}
        </p>
      </div>
      <ReportsTable
        result={result}
        critical={critical.flatMap(({ data }) => data)}
        role={role}
      />
    </div>
  );
}
