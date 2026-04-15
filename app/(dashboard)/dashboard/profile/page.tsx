import { createClient } from "@/lib/supabase/server"
import { ProfileCard } from "@/components/dashboard/profile-card"

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: center } = await supabase
    .from("emergency_centers")
    .select("*")
    .eq("id", user.id)
    .single()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile</h1>
        <p className="text-muted-foreground">
          Manage your emergency center profile and settings
        </p>
      </div>

      <ProfileCard center={center} userEmail={user.email || ""} />
    </div>
  )
}
