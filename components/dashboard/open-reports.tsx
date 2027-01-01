"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleCheck, MapPin } from "lucide-react";
import { ElapsedTime } from "@/components/elapsed-time";
import { SeverityBadge, StatusBadge } from "@/components/reports/badges";
import ReportsMap from "@/components/reports/reports-map";
import { SEVERITY_COLORS, hasLocation, typeIcon } from "@/lib/report-utils";
import type { Report } from "@/lib/types";
import { panelLink } from "./panel";

const SHOWN = 6;

/** What needs somebody now: the list and the map show the same reports. */
export function OpenReports({
  reports,
  total,
  area,
}: {
  /** Most urgent first. */
  reports: Report[];
  total: number;
  area: "/center" | "/admin";
}) {
  const router = useRouter();
  const open = useCallback(
    (id: string) => router.push(`${area}/reports?id=${id}`),
    [router, area],
  );

  if (reports.length === 0) {
    return (
      <section className="flex flex-col items-center rounded-xl border bg-card px-6 py-14 text-center">
        <CircleCheck aria-hidden className="h-10 w-10 text-success" />
        <h2 className="mt-4 font-semibold">Nobody is waiting</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          New emergencies appear here by themselves, with an alarm if sound is
          on.
        </p>
      </section>
    );
  }

  const located = reports.filter(hasLocation);

  return (
    <section className="grid overflow-hidden rounded-xl border bg-card xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-4 px-5 pt-5 pb-2">
          <h2 className="font-semibold">Open emergencies</h2>
          <p className="flex gap-4 text-sm">
            <Link href={`${area}/map`} className={panelLink}>
              Full map
            </Link>
            <Link href={`${area}/reports`} className={panelLink}>
              All reports
            </Link>
          </p>
        </div>
        <ul className="divide-y">
          {reports.slice(0, SHOWN).map((report) => (
            <OpenReport
              key={report.id}
              report={report}
              href={`${area}/reports?id=${report.id}`}
              showMissingCenter={area === "/admin"}
            />
          ))}
        </ul>
        {total > SHOWN && (
          <p className="border-t px-5 py-3 text-sm">
            <Link href={`${area}/map`} className={panelLink}>
              Show all {total} on the map
            </Link>
          </p>
        )}
      </div>
      <ReportsMap
        embedded
        reports={located}
        onOpen={open}
        className="h-72 rounded-none border-0 border-t xl:h-full xl:min-h-72 xl:border-t-0 xl:border-l"
      />
    </section>
  );
}

function OpenReport({
  report,
  href,
  showMissingCenter,
}: {
  report: Report;
  href: string;
  showMissingCenter: boolean;
}) {
  const Icon = typeIcon(report.emergencyType);
  const waiting = report.status === "Active";

  return (
    <li>
      <Link
        href={href}
        className="flex items-start gap-4 px-5 py-4 outline-offset-[-2px] transition-colors hover:bg-muted/60"
      >
        {/* Same colour and ring as the marker on the map */}
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: SEVERITY_COLORS[report.severity ?? "medium"] }}
        >
          <Icon aria-hidden className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium">{report.emergencyType}</span>
            <SeverityBadge severity={report.severity} />
            {/* On a phone "waiting", beside the time, already says it */}
            <span className={waiting ? "max-sm:hidden" : undefined}>
              <StatusBadge status={report.status} />
            </span>
          </span>
          <span className="mt-1 line-clamp-3 text-sm text-foreground/80">
            {report.details}
          </span>
          <span className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin aria-hidden className="h-3.5 w-3.5 shrink-0" />
              {report.locationAddress ??
                (hasLocation(report) ? "See the map" : "Location unknown")}
            </span>
            {showMissingCenter && !report.centerId && (
              <span className="font-medium text-destructive dark:text-red-400">
                No center assigned
              </span>
            )}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-semibold tabular-nums">
            <ElapsedTime since={report.createdAt} />
          </span>
          <span className="text-xs text-muted-foreground">
            {waiting ? "waiting" : "since report"}
          </span>
        </span>
      </Link>
    </li>
  );
}
