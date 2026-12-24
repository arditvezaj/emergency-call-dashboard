import { api } from "@/lib/api";
import { CentersTable } from "@/components/admin/centers-table";
import { PageLinks } from "@/components/admin/page-links";
import type { AdminCenter, Paginated } from "@/lib/types";

export default async function AdminCentersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const { data, total, limit } = await api.get<Paginated<AdminCenter>>(
    `/admin/centers?limit=50&page=${page}`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Centers
        </h1>
        <p className="text-muted-foreground">Manage emergency response centers</p>
      </div>
      <CentersTable key={page} centers={data} total={total} />
      <PageLinks page={page} pages={Math.ceil(total / limit)} />
    </div>
  );
}
