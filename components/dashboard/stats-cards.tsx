import {
  Activity,
  CheckCircle,
  Clock,
  Siren,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { ReportStats } from "@/lib/types";

export function StatsCards({ stats }: { stats: ReportStats }) {
  const { byStatus, openCritical, avgResponseMinutes, days } = stats;
  const cards: {
    title: string;
    value: string | number;
    icon: LucideIcon;
    style: string;
  }[] = [
    {
      title: "Critical, open",
      value: openCritical,
      icon: Siren,
      style: "bg-destructive/10 text-destructive",
    },
    {
      title: "Active",
      value: byStatus.Active,
      icon: Clock,
      style: "bg-warning/10 text-warning",
    },
    {
      title: "In Progress",
      value: byStatus["In Progress"],
      icon: Activity,
      style: "bg-chart-3/10 text-chart-3",
    },
    {
      title: "Resolved",
      value: byStatus.Resolved,
      icon: CheckCircle,
      style: "bg-success/10 text-success",
    },
    {
      title: `Avg. response, ${days} days`,
      value:
        avgResponseMinutes === null ? "No data yet" : `${avgResponseMinutes} min`,
      icon: Timer,
      style: "bg-primary/10 text-primary",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(({ title, value, icon: Icon, style }) => (
        <Card key={title} className="border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${style}`}
            >
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p
                className={`font-bold ${typeof value === "string" && value.length > 8 ? "text-base" : "text-2xl"}`}
              >
                {value}
              </p>
              <p className="text-sm text-muted-foreground">{title}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
