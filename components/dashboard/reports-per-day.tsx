import { format, parseISO } from "date-fns";
import type { ReportStats } from "@/lib/types";
import { Panel } from "./panel";

/** One column per day. Every count is written out, so there is no axis. */
export function ReportsPerDay({ stats }: { stats: ReportStats }) {
  const { byDay, days } = stats;
  const total = byDay.reduce((sum, { count }) => sum + count, 0);
  const most = Math.max(1, ...byDay.map(({ count }) => count));

  return (
    <Panel
      title={`Last ${days} days`}
      aside={`${total} ${total === 1 ? "report" : "reports"}`}
    >
      <ol className="flex min-h-44 flex-1 items-stretch gap-2">
        {byDay.map(({ date, count }) => {
          const day = parseISO(date);
          return (
            <li
              key={date}
              title={`${format(day, "EEEE, MMMM d")}: ${count}`}
              className="group flex min-w-0 flex-1 flex-col text-center"
            >
              <span className="flex flex-1 flex-col items-center justify-end border-b">
                <span
                  className={`pb-1 text-sm tabular-nums ${count ? "font-medium" : "text-muted-foreground"}`}
                >
                  {count}
                </span>
                {count > 0 && (
                  <span
                    className="w-full max-w-7 rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-80"
                    style={{ height: `${(count / most) * 80}%` }}
                  />
                )}
              </span>
              <time
                dateTime={date}
                className="pt-2 text-xs text-muted-foreground"
              >
                {format(day, "EEE")}
                <span className="block">{format(day, "d")}</span>
              </time>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
