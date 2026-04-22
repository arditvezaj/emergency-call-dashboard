import { api } from "@/lib/api";
import { CentersTable } from "@/components/admin/centers-table";
import type { AdminCenter, PaginatedResponse } from "@/lib/types";

export default async function AdminCentersPage() {
  let centers: AdminCenter[] = [];
  let total = 0;

  try {
    const res = await api.get<PaginatedResponse<AdminCenter>>(
      "/admin/centers?limit=100",
    );
    centers = res.data;
    total = res.total;
  } catch {
    // render empty
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Centers
        </h1>
        <p className="text-muted-foreground">
          Manage emergency response centers
        </p>
      </div>

      <CentersTable centers={centers} total={total} />
    </div>
  );
}
