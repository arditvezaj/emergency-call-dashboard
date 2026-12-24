import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/api";
import { AuthProvider } from "@/lib/auth-context";
import { LiveProvider } from "@/components/live/live-provider";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user.role !== "admin") redirect("/center");

  return (
    <AuthProvider initialUser={user}>
      <LiveProvider>
        <AdminShell user={user}>{children}</AdminShell>
      </LiveProvider>
    </AuthProvider>
  );
}
