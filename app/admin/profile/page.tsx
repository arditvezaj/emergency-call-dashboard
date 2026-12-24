import { getCurrentUser } from "@/lib/api";
import { AdminProfileForm } from "@/components/admin/admin-profile-form";

export default async function AdminProfilePage() {
  const profile = await getCurrentUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-muted-foreground">
          Manage your administrator information and password
        </p>
      </div>

      <AdminProfileForm initialProfile={profile} />
    </div>
  );
}
