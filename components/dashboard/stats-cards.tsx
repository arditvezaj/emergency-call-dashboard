"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
} from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalReports: number;
    pendingReports: number;
    inProgressReports: number;
    resolvedReports: number;
    criticalReports: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Pending",
      value: stats.pendingReports,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "In Progress",
      value: stats.inProgressReports,
      icon: Activity,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
    },
    {
      title: "Resolved",
      value: stats.resolvedReports,
      icon: CheckCircle,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: "Total Reports",
      value: stats.totalReports,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    // {
    //   title: "Critical",
    //   value: stats.criticalReports,
    //   icon: AlertTriangle,
    //   color: "text-destructive",
    //   bgColor: "bg-destructive/10",
    // },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="border-border">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div
                className={`shrink-0 w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center`}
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
