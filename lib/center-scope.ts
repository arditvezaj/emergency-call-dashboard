import type { Notification, Report } from "@/lib/types";

type ReportScopeShape = Pick<Report, "emergencyType"> &
  Partial<Pick<Report, "centerId">> & {
    center_id?: string | null;
  };

export const ALL_REPORT_TYPES = [
  "fire",
  "car crash",
  "violence",
  "medical",
  "rescue",
  "other",
];

const CENTER_REPORT_TYPES: Record<string, string[]> = {
  fire: ["fire", "rescue"],
  firefighter: ["fire", "rescue"],
  firefighters: ["fire", "rescue"],
  rescue: ["fire", "rescue"],
  police: ["car crash", "violence", "other"],
  medical: ["medical"],
  ambulance: ["medical"],
};

export const REPORT_TYPE_LABELS: Record<string, string> = {
  fire: "Fire",
  "car crash": "Car Crash",
  crash: "Car Crash",
  violence: "Violence",
  medical: "Medical",
  rescue: "Rescue",
  other: "Other",
};

export function getPrimaryReportTypeForCenter(
  centerType?: string | null,
): string | null {
  return getReportTypesForCenter(centerType)[0] ?? null;
}

function normalizeCenterType(centerType?: string | null): string | null {
  if (centerType === undefined) return null;
  const normalized = centerType?.trim().toLowerCase();
  if (!normalized) return null;

  if (normalized in CENTER_REPORT_TYPES) return normalized;

  const knownTypes = [
    "ambulance",
    "police",
    "medical",
    "firefighters",
    "rescue",
    "fire",
  ];
  return knownTypes.find((type) => normalized.includes(type)) ?? null;
}

export function normalizeReportType(reportType?: string | null): string | null {
  const normalized = reportType?.trim().toLowerCase();
  if (!normalized) return null;

  const compact = normalized.replace(/[\s_-]+/g, "");

  if (normalized === "crash" || compact === "carcrash") {
    return "car crash";
  }

  if (normalized === "ambulance") return "medical";
  if (normalized in REPORT_TYPE_LABELS) return normalized;
  return normalized;
}

export function getReportTypesForCenter(centerType?: string | null): string[] {
  if (centerType === undefined) return ALL_REPORT_TYPES;
  const normalized = normalizeCenterType(centerType);
  return normalized ? CENTER_REPORT_TYPES[normalized] ?? [] : [];
}

export function getReportCenterId(
  report: Pick<ReportScopeShape, "centerId" | "center_id"> | null | undefined,
) {
  return report?.centerId ?? report?.center_id ?? null;
}

export function isReportInCenterScope(
  report: ReportScopeShape | null | undefined,
  centerType?: string | null,
  centerId?: string | null,
) {
  if (centerId) {
    return getReportCenterId(report) === centerId;
  }

  if (centerType === undefined) return true;
  const reportType = normalizeReportType(report?.emergencyType);
  if (!reportType) return false;
  return getReportTypesForCenter(centerType).includes(reportType);
}

export function filterReportsForCenter<T extends ReportScopeShape>(
  reports: T[],
  centerType?: string | null,
  centerId?: string | null,
) {
  if (centerId) {
    return reports.filter((report) => getReportCenterId(report) === centerId);
  }

  if (centerType === undefined) return reports;
  const allowedTypes = getReportTypesForCenter(centerType);
  if (allowedTypes.length === 0) return [];
  return reports.filter((report) =>
    allowedTypes.includes(normalizeReportType(report.emergencyType) ?? ""),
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
    const reportType = normalizeReportType(notification.report?.emergencyType);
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

export function appendCenterIdToPath(path: string, centerId?: string | null) {
  if (!centerId) return path;

  const [base, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  params.set("centerId", centerId);
  return `${base}?${params.toString()}`;
}
