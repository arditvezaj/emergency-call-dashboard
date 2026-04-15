import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch emergency center profile
  const { data: center } = await supabase
    .from("emergency_centers")
    .select("*")
    .eq("user_id", user.id)
    .single()

  return (
    <DashboardShell user={user} center={center}>
      {children}
    </DashboardShell>
  )
}
