import { getCurrentUser } from "@/lib/api";
import { Dashboard } from "@/components/dashboard/dashboard";

export default async function CenterPage() {
  const user = await getCurrentUser();
  return (
    <Dashboard role="center" scope={user.centerName ?? "Emergency Center"} />
  );
}
