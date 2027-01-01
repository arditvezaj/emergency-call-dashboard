import { typeIcon } from "@/lib/report-utils";
import type { ReportStats } from "@/lib/types";
import { Panel } from "./panel";

export function ReportsByType({ stats }: { stats: ReportStats }) {
  const types = Object.entries(stats.byType)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a);
  const most = types[0]?.[1] ?? 1;

  return (
    <Panel title="By type" aside={`last ${stats.days} days`}>
      {types.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No reports in the last {stats.days} days.
        </p>
      ) : (
        <ul className="space-y-3.5">
          {types.map(([type, count]) => {
            const Icon = typeIcon(type);
            return (
              <li key={type} className="flex items-center gap-3">
                <Icon
                  aria-hidden
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-3 text-sm">
                    <span className="truncate">{type}</span>
                    <span className="font-medium tabular-nums">{count}</span>
                  </span>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-primary"
                      style={{ width: `${(count / most) * 100}%` }}
                    />
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
