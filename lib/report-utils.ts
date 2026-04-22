import type { Report, ReportUser } from "@/lib/types";

type ReportWithReporterShapes = Report & {
  user?: ReportUser | null;
  reporter?: ReportUser | null;
  user_id?: string | null;
};

export function getReportUserId(report: ReportWithReporterShapes) {
  return report.userId ?? report.user_id ?? null;
}

export function resolveReportReporter(
  report: ReportWithReporterShapes,
  users: ReportUser[] = [],
) {
  const userId = getReportUserId(report);

  return users.find((user) => user.id === userId) ?? null;
}

export function withResolvedReporter<T extends ReportWithReporterShapes>(
  report: T,
  users: ReportUser[] = [],
) {
  const reporter = resolveReportReporter(report, users);
  return reporter ? { ...report, reporter } : report;
}
