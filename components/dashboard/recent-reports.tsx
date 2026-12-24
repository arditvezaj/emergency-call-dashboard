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
import { LocalTime } from "@/components/local-time";
import { SeverityBadge, StatusBadge } from "@/components/reports/badges";
import { typeIcon } from "@/lib/report-utils";
import { ArrowRight } from "lucide-react";

interface RecentReportsProps {
  reports: Report[];
  reportsPath: string;
}

export function RecentReports({ reports, reportsPath }: RecentReportsProps) {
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
          <Link href={reportsPath}>
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {reports.map((report) => {
            const Icon = typeIcon(report.emergencyType);
            return (
              <Link
                key={report.id}
                href={`${reportsPath}?id=${report.id}`}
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
                    <StatusBadge status={report.status} />
                    <SeverityBadge severity={report.severity} />
                    <span className="text-xs text-muted-foreground">
                      <LocalTime value={report.createdAt} pattern="relative" />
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
