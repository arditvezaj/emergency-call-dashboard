import { api } from "@/lib/api";
import { UsersTable } from "@/components/admin/users-table";
import type { AdminUser, PaginatedResponse } from "@/lib/types";

export default async function AdminUsersPage() {
  let users: AdminUser[] = [];
  let total = 0;

  try {
    const res = await api.get<PaginatedResponse<AdminUser>>(
      "/admin/users?limit=100",
    );
    users = res.data;
    total = res.total;
  } catch {
    // render empty
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Users
        </h1>
        <p className="text-muted-foreground">
          All registered mobile app users
        </p>
      </div>

      <UsersTable users={users} total={total} />
    </div>
  );
}
