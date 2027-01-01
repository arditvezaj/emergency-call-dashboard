import Link from "next/link";
import { Building2, FileText, Users } from "lucide-react";
import { api } from "@/lib/api";
import { Dashboard } from "@/components/dashboard/dashboard";
import type { AdminStats } from "@/lib/types";

export default async function AdminPage() {
  return <Dashboard role="admin" scope="All centers" aside={<Platform />} />;
}

async function Platform() {
  const stats = await api.get<AdminStats>("/admin/stats");
  const totals = [
    { label: "users", value: stats.totalUsers, href: "/admin/users", Icon: Users },
    { label: "centers", value: stats.totalCenters, href: "/admin/centers", Icon: Building2 },
    { label: "reports", value: stats.totalReports, href: "/admin/reports", Icon: FileText },
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
      {totals.map(({ label, value, href, Icon }) => (
        <li key={label}>
          <Link
            href={href}
            className="flex items-center gap-1.5 rounded-sm hover:text-foreground"
          >
            <Icon aria-hidden className="h-4 w-4" />
            <span>
              <span className="font-medium text-foreground">{value}</span>{" "}
              {label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
