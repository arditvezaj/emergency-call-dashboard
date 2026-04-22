import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { AuthProvider } from "@/lib/auth-context";
import { AdminShell } from "@/components/admin/admin-shell";
import type { AuthUser } from "@/lib/types";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  const role = cookieStore.get("user_role")?.value;
  const userDataStr = cookieStore.get("user_data")?.value;

  if (!token) redirect("/login");
  if (role === "center") redirect("/center");
  if (role !== "admin") redirect("/login");

  let user: AuthUser | null = userDataStr ? JSON.parse(userDataStr) : null;
  if (!user) {
    try {
      user = await api.get<AuthUser>("/profile");
    } catch {
      redirect("/login");
    }
  }

  if (!user) redirect("/login");

  return (
    <AuthProvider initialUser={user}>
      <AdminShell user={user}>{children}</AdminShell>
    </AuthProvider>
  );
}
