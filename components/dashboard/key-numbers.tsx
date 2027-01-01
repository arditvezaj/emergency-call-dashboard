import Link from "next/link";
import { Siren } from "lucide-react";
import { formatElapsed } from "@/lib/report-utils";
import type { ReportStats } from "@/lib/types";
import { cn } from "@/lib/utils";

interface KeyNumber {
  label: string;
  value: string | number;
  note: string;
  href?: string;
  alarming?: boolean;
}

export function KeyNumbers({
  stats,
  reportsPath,
}: {
  stats: ReportStats;
  reportsPath: string;
}) {
  const { byStatus, openCritical, avgResponseMinutes, days, total } = stats;
  const numbers: KeyNumber[] = [
    {
      label: "Critical",
      value: openCritical,
      note: "open right now",
      href: `${reportsPath}?severity=critical`,
      alarming: openCritical > 0,
    },
    {
      label: "Active",
      value: byStatus.Active,
      note: "waiting for a response",
      href: `${reportsPath}?status=Active`,
    },
    {
      label: "In Progress",
      value: byStatus["In Progress"],
      note: "being handled",
      href: `${reportsPath}?status=In+Progress`,
    },
    {
      label: "Response time",
      value:
        avgResponseMinutes === null
          ? "–"
          : avgResponseMinutes < 1
            ? "< 1 min"
            : formatElapsed(avgResponseMinutes * 60_000),
      note:
        avgResponseMinutes === null
          ? `no responses in ${days} days`
          : `average, last ${days} days`,
    },
    {
      label: "Resolved",
      value: byStatus.Resolved,
      note: `of ${total} ${total === 1 ? "report" : "reports"} in total`,
      href: `${reportsPath}?status=Resolved`,
    },
  ];

  return (
    <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3 lg:grid-cols-5">
      {numbers.map(({ label, value, note, href, alarming }) => {
        const content = (
          <>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              {alarming && (
                <Siren aria-hidden className="h-4 w-4 text-destructive dark:text-red-400" />
              )}
              {label}
            </span>
            <span
              className={cn(
                "mt-1 text-2xl font-semibold tracking-tight",
                alarming && "text-destructive dark:text-red-400",
              )}
            >
              {value}
            </span>
            <span className="text-xs text-muted-foreground">{note}</span>
          </>
        );
        return (
          <li
            key={label}
            className="flex bg-card last:max-sm:col-span-2 last:sm:max-lg:col-span-2"
          >
            {href ? (
              <Link
                href={href}
                className="flex flex-1 flex-col px-5 py-4 outline-offset-[-2px] transition-colors hover:bg-muted/60"
              >
                {content}
              </Link>
            ) : (
              <div className="flex flex-1 flex-col px-5 py-4">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
