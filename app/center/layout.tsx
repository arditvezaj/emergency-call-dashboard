import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/api";
import { AuthProvider } from "@/lib/auth-context";
import { LiveProvider } from "@/components/live/live-provider";
import { CenterShell } from "@/components/center/center-shell";

export default async function CenterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user.role !== "center") redirect("/admin");

  return (
    <AuthProvider initialUser={user}>
      <LiveProvider>
        <CenterShell user={user}>{children}</CenterShell>
      </LiveProvider>
    </AuthProvider>
  );
}
