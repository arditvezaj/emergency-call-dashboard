"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Report } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowRight,
  Flame,
  Car,
  HelpCircle,
  Ambulance,
  ShieldAlert,
  LifeBuoy,
} from "lucide-react";

interface RecentReportsProps {
  reports: Report[];
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Ambulance,
  violence: ShieldAlert,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const statusColors: Record<string, string> = {
  Active: "bg-warning/10 text-warning-foreground border-warning/20",
  "In Progress": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  Resolved: "bg-success/10 text-success border-success/20",
};

export function RecentReports({ reports }: RecentReportsProps) {
  if (reports.length === 0) {
    return (
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg">Recent Reports</CardTitle>
          <CardDescription>Latest emergency reports received</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <p>No reports yet</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg">Recent Reports</CardTitle>
          <CardDescription>Latest emergency reports received</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/reports">
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {reports.map((report) => {
            const Icon =
              typeIcons[report.emergencyType?.toLowerCase()] || HelpCircle;
            return (
              <Link
                key={report.id}
                href={`/dashboard/reports?id=${report.id}`}
                className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm truncate">
                      {report.emergencyType}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {report.details}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border ${statusColors[report.status] || "bg-muted text-muted-foreground border-muted"}`}
                    >
                      {report.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(report.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
