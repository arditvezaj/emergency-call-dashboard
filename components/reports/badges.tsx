import { cn } from "@/lib/utils";
import { SEVERITY_STYLES, STATUS_STYLES } from "@/lib/report-utils";
import type { ReportStatus, Severity } from "@/lib/types";

const base = "inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs";

export function StatusBadge({ status }: { status: ReportStatus }) {
  return <span className={cn(base, STATUS_STYLES[status])}>{status}</span>;
}

export function SeverityBadge({ severity }: { severity?: Severity }) {
  if (!severity) return null;
  return (
    <span
      className={cn(base, "font-medium capitalize", SEVERITY_STYLES[severity])}
    >
      {severity}
    </span>
  );
}
