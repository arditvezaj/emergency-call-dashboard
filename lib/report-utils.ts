import {
  Ambulance,
  Car,
  Flame,
  HelpCircle,
  LifeBuoy,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";
import type { Report, ReportStatus, Severity } from "@/lib/types";

const TYPE_ICONS: Record<string, LucideIcon> = {
  fire: Flame,
  firefighters: Flame,
  medical: Ambulance,
  ambulance: Ambulance,
  violence: ShieldAlert,
  police: ShieldAlert,
  crash: Car,
  "car crash": Car,
  rescue: LifeBuoy,
};

export const typeIcon = (type?: string | null): LucideIcon =>
  TYPE_ICONS[type?.trim().toLowerCase() ?? ""] ?? HelpCircle;

export const EMERGENCY_TYPES = [
  "Car Crash",
  "Medical",
  "Fire",
  "Violence",
  "Rescue",
  "Other",
];

export const STATUSES: ReportStatus[] = [
  "Active",
  "In Progress",
  "Resolved",
  "Cancelled",
];

export const STATUS_STYLES: Record<ReportStatus, string> = {
  Active: "bg-warning/10 text-warning-foreground dark:text-warning",
  "In Progress": "bg-chart-3/10 text-blue-700 dark:text-blue-300",
  Resolved: "bg-success/10 text-green-800 dark:text-green-300",
  Cancelled: "bg-muted text-muted-foreground",
};

/** Worst first. */
export const SEVERITIES: Severity[] = ["critical", "high", "medium", "low"];

export const SEVERITY_STYLES: Record<Severity, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-chart-2/15 text-foreground",
  medium: "bg-chart-3/10 text-blue-700 dark:text-blue-300",
  low: "bg-muted text-muted-foreground",
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: "var(--destructive)",
  high: "var(--chart-2)",
  medium: "var(--chart-3)",
  low: "var(--muted-foreground)",
};

export const isOpen = (report: Pick<Report, "status">) =>
  report.status === "Active" || report.status === "In Progress";

/** Who to help first: nobody on it yet, then the worst, then the longest wait. */
export const byUrgency = (
  a: Pick<Report, "status" | "severity" | "createdAt">,
  b: Pick<Report, "status" | "severity" | "createdAt">,
) =>
  Number(a.status !== "Active") - Number(b.status !== "Active") ||
  SEVERITIES.indexOf(a.severity ?? "medium") -
    SEVERITIES.indexOf(b.severity ?? "medium") ||
  Date.parse(a.createdAt) - Date.parse(b.createdAt);

/** "now", "34 min", "2 h 5 min", "3 days" */
export function formatElapsed(milliseconds: number) {
  const minutes = Math.floor(milliseconds / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? "1 day" : `${days} days`;
}

/** The app sends 0,0 when it could not get a GPS fix. */
export const hasLocation = (
  point: Pick<Report, "latitude" | "longitude">,
): boolean => !(Number(point.latitude) === 0 && Number(point.longitude) === 0);

export const mapsUrl = ({
  latitude,
  longitude,
}: Pick<Report, "latitude" | "longitude">) =>
  `https://www.google.com/maps?q=${latitude},${longitude}`;

export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b.latitude - a.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((b.longitude - a.longitude) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
