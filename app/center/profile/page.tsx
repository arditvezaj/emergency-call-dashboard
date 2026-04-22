import { api } from "@/lib/api";
import { CenterProfileForm } from "@/components/center/center-profile-form";
import type { AuthUser } from "@/lib/types";

export default async function CenterProfilePage() {
  let profile: AuthUser | null = null;

  try {
    profile = await api.get<AuthUser>("/profile");
  } catch {
    // fall back to cookie data via client component
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="text-muted-foreground">
          Manage your emergency center information
        </p>
      </div>

      <CenterProfileForm initialProfile={profile} />
    </div>
  );
}
