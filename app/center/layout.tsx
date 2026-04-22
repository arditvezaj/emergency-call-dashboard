import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { AuthProvider } from "@/lib/auth-context";
import { CenterShell } from "@/components/center/center-shell";
import type { AuthUser } from "@/lib/types";

export default async function CenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  const role = cookieStore.get("user_role")?.value;
  const userDataStr = cookieStore.get("user_data")?.value;

  if (!token) redirect("/login");
  if (role === "admin") redirect("/admin");
  if (role !== "center") redirect("/login");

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
      <CenterShell user={user}>{children}</CenterShell>
    </AuthProvider>
  );
}
