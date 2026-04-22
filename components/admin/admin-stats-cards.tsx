import { Card, CardContent } from "@/components/ui/card";
import { Users, Building2, FileText, Activity } from "lucide-react";
import type { AdminStats } from "@/lib/types";

export function AdminStatsCards({ stats }: { stats: AdminStats }) {
  const cards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Total Centers",
      value: stats.totalCenters,
      icon: Building2,
      color: "text-chart-3",
      bg: "bg-chart-3/10",
    },
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: FileText,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      title: "Active Reports",
      value: stats.reportsByStatus?.Active ?? 0,
      icon: Activity,
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div
                className={`shrink-0 w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center`}
              >
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {card.value}
                </p>
                <p className="text-sm text-muted-foreground">{card.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
