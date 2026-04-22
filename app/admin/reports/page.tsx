import { api } from "@/lib/api";
import { AdminReportsTable } from "@/components/admin/admin-reports-table";
import type {
  Report,
  ReportUser,
  PaginatedResponse,
  AdminUser,
} from "@/lib/types";

export default async function AdminReportsPage() {
  let reports: Report[] = [];
  let users: ReportUser[] = [];
  let total = 0;

  try {
    const [res, usersRes] = await Promise.all([
      api.get<PaginatedResponse<Report>>("/admin/reports?limit=200"),
      api.get<PaginatedResponse<ReportUser>>("/admin/users?limit=100"),
    ]);
    users = Array.isArray(usersRes.data) ? usersRes.data : [];
    reports = res.data;
    total = res.total;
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
          All emergency reports across every center
        </p>
      </div>

      <AdminReportsTable reports={reports} users={users} total={total} />
    </div>
  );
}
