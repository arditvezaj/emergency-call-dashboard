import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ReportsTable } from "@/components/dashboard/reports-table";
import { Spinner } from "@/components/ui/spinner";

export default async function ReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: reports, error }, { data: users }] = await Promise.all([
    supabase
      .from("reports")
      .select("*")
      .order("createdAt", { ascending: false }),
    supabase.from("users").select("*"),
  ]);

  if (error) console.error("Reports fetch error:", error);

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
          reports={reports || []}
          users={users || []}
          centerId={user.id}
        />
      </Suspense>
    </div>
  );
}
