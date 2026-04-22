import type { Notification, Report } from "@/lib/types";

export const ALL_REPORT_TYPES = [
  "fire",
  "medical",
  "violence",
  "car crash",
  "rescue",
  "other",
];

const CENTER_REPORT_TYPES: Record<string, string[]> = {
  fire: ["fire"],
  medical: ["medical"],
  ambulance: ["medical"],
  police: ["violence", "car crash"],
  rescue: ["rescue"],
  other: ["other"],
};

export const REPORT_TYPE_LABELS: Record<string, string> = {
  fire: "Fire",
  medical: "Medical",
  violence: "Violence",
  "car crash": "Car Crash",
  rescue: "Rescue",
  other: "Other",
};

export function getReportTypesForCenter(centerType?: string | null): string[] {
  if (centerType === undefined) return ALL_REPORT_TYPES;
  if (!centerType) return [];
  return CENTER_REPORT_TYPES[centerType.toLowerCase()] ?? [
    centerType.toLowerCase(),
  ];
}

export function isReportInCenterScope(
  report: Pick<Report, "emergencyType"> | null | undefined,
  centerType?: string | null,
) {
  if (centerType === undefined) return true;
  const reportType = report?.emergencyType?.toLowerCase();
  if (!reportType) return false;
  return getReportTypesForCenter(centerType).includes(reportType);
}

export function filterReportsForCenter<T extends Pick<Report, "emergencyType">>(
  reports: T[],
  centerType?: string | null,
) {
  if (centerType === undefined) return reports;
  const allowedTypes = getReportTypesForCenter(centerType);
  if (allowedTypes.length === 0) return [];
  return reports.filter((report) =>
    allowedTypes.includes(report.emergencyType?.toLowerCase()),
  );
}

export function filterNotificationsForCenter<T extends Notification>(
  notifications: T[],
  centerType?: string | null,
) {
  if (centerType === undefined) return notifications;
  const allowedTypes = getReportTypesForCenter(centerType);
  if (allowedTypes.length === 0) return [];

  return notifications.filter((notification) => {
    const reportType = notification.report?.emergencyType?.toLowerCase();
    return reportType ? allowedTypes.includes(reportType) : false;
  });
}

export function appendReportTypesToPath(
  path: string,
  centerType?: string | null,
) {
  const allowedTypes = getReportTypesForCenter(centerType);
  if (allowedTypes.length === 0) return path;

  const [base, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  allowedTypes.forEach((type) => params.append("emergencyType", type));
  return `${base}?${params.toString()}`;
}
