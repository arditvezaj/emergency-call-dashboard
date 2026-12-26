import { api } from "@/lib/api";
import { UsersTable } from "@/components/admin/users-table";
import { PageLinks } from "@/components/admin/page-links";
import type { AdminUser, Paginated } from "@/lib/types";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const { data, total, limit } = await api.get<Paginated<AdminUser>>(
    `/admin/users?limit=50&page=${page}`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Users
        </h1>
        <p className="text-muted-foreground">All registered mobile app users</p>
      </div>
      <UsersTable key={page} users={data} total={total} />
      <PageLinks page={page} pages={Math.ceil(total / limit)} />
    </div>
  );
}
