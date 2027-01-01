import Link from "next/link";
import { LocalTime } from "@/components/local-time";
import { typeIcon } from "@/lib/report-utils";
import type { Report } from "@/lib/types";
import { Panel, panelLink } from "./panel";

export function ResolvedReports({
  reports,
  reportsPath,
}: {
  reports: Report[];
  reportsPath: string;
}) {
  return (
    <Panel
      title="Latest resolved"
      aside={
        <Link href={`${reportsPath}?status=Resolved`} className={panelLink}>
          View all
        </Link>
      }
    >
      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Reports appear here once they are resolved.
        </p>
      ) : (
        <ul className="-mx-2 -my-1">
          {reports.map((report) => {
            const Icon = typeIcon(report.emergencyType);
            return (
              <li key={report.id}>
                <Link
                  href={`${reportsPath}?id=${report.id}`}
                  className="flex items-start gap-3 rounded-lg p-2 text-sm transition-colors hover:bg-muted/60"
                >
                  <Icon
                    aria-hidden
                    className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">
                      <span className="sr-only">{report.emergencyType}: </span>
                      {report.details}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {report.locationAddress && `${report.locationAddress}, `}
                      <LocalTime value={report.createdAt} pattern="relative" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
