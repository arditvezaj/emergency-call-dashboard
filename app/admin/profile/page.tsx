import { cookies } from "next/headers";
import { api } from "@/lib/api";
import { AdminProfileForm } from "@/components/admin/admin-profile-form";
import type { AuthUser } from "@/lib/types";

export default async function AdminProfilePage() {
  const cookieStore = await cookies();
  const userDataStr = cookieStore.get("user_data")?.value;
  const cookieProfile: AuthUser | null = userDataStr
    ? JSON.parse(userDataStr)
    : null;
  let profile = cookieProfile;

  try {
    profile = await api.get<AuthUser>("/profile");
  } catch {
    // fall back to cookie data
  }

  if (!profile) return null;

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
