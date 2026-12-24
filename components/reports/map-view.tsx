"use client";

import { useCallback, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocalTime } from "@/components/local-time";
import {
  SEVERITIES,
  SEVERITY_COLORS,
  hasLocation,
} from "@/lib/report-utils";
import type { Report, Role } from "@/lib/types";
import { ReportDialog } from "./report-dialog";
import ReportsMap from "./reports-map";

export function MapView({ reports, role }: { reports: Report[]; role: Role }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = useCallback((id: string) => setOpenId(id), []);
  const located = reports.filter(hasLocation);
  const unknown = reports.filter((report) => !hasLocation(report));

  return (
    <div className="space-y-4">
      {unknown.length > 0 && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Location unknown ({unknown.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {unknown.map((report) => (
              <button
                key={report.id}
                type="button"
                onClick={() => open(report.id)}
                className="flex w-full justify-between rounded-lg p-2 text-left text-sm hover:bg-muted"
              >
                <span>
                  {report.emergencyType} ·{" "}
                  {report.reporter?.fullName ?? "Unknown reporter"}
                </span>
                <span className="text-muted-foreground">
                  <LocalTime value={report.createdAt} pattern="relative" />
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
      <ReportsMap reports={located} onOpen={open} />
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        {SEVERITIES.map((severity) => (
          <span key={severity} className="flex items-center gap-1.5 capitalize">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: SEVERITY_COLORS[severity] }}
            />
            {severity}
          </span>
        ))}
        <span>{located.length} open reports on the map</span>
      </div>
      {openId && (
        <ReportDialog
          key={openId}
          id={openId}
          role={role}
          onClose={() => setOpenId(null)}
        />
      )}
    </div>
  );
}
