import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { ReportsTable } from "@/components/dashboard/reports-table"
import { Spinner } from "@/components/ui/spinner"

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: reports } = await supabase
    .from("reports")
    .select(`
      *,
      reporter:reporters(*)
    `)
    .eq("center_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
        <p className="text-muted-foreground">
          Manage and respond to emergency reports
        </p>
      </div>

      <Suspense fallback={<div className="flex items-center justify-center py-20"><Spinner className="w-8 h-8" /></div>}>
        <ReportsTable reports={reports || []} centerId={user.id} />
      </Suspense>
    </div>
  )
}
