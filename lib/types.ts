export type ReportStatus = "Active" | "In Progress" | "Resolved" | "Cancelled";
export type Severity = "low" | "medium" | "high" | "critical";
export type Role = "center" | "admin";

export type ActionResult<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: string };

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  fullName: string | null;
  centerName?: string | null;
  centerType?: string | null;
  locationAddress?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  isActive?: boolean;
  photoUri?: string | null;
  logoUri?: string | null;
  phoneNumber?: string | null;
  emergencyPhoneNumber?: string | null;
  operatingHours?: string | null;
  coverageArea?: string | null;
  description?: string | null;
}

export interface Reporter {
  id: string;
  fullName: string | null;
  email: string | null;
  phoneNumber: string | null;
  // Only while the report is open
  dateOfBirth?: string | null;
  height?: number | null;
  weight?: number | null;
  bloodType?: string | null;
  allergies?: string[] | null;
  conditions?: string[] | null;
  medications?: string | null;
}

export interface Report {
  id: string;
  emergencyType: string;
  latitude: number;
  longitude: number;
  locationAccuracy?: number | null;
  locationAddress: string | null;
  details: string;
  status: ReportStatus;
  severity?: Severity;
  userId: string | null;
  centerId: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string | null;
  reporter?: Reporter | null;
}

export interface ReportEvent {
  type:
    | "created"
    | "status_changed"
    | "assigned"
    | "location_updated"
    | "cancelled";
  fromStatus: ReportStatus | null;
  toStatus: ReportStatus | null;
  note: string | null;
  createdAt: string;
}

export interface ReportDetails extends Report {
  center: {
    id: string;
    centerName: string | null;
    phoneNumber: string | null;
    emergencyPhoneNumber: string | null;
  } | null;
  timeline: ReportEvent[];
  emergencyContacts?: {
    name: string;
    phoneNumber: string;
    relationship: string | null;
  }[];
}

export interface ReportStats {
  total: number;
  byStatus: Record<ReportStatus, number>;
  openCritical: number;
  days: number;
  byType: Record<string, number>;
  byDay: { date: string; count: number }[];
  avgResponseMinutes: number | null;
}

export interface Notification {
  id: string;
  report_id: string | null;
  title: string;
  message: string;
  is_read: boolean;
  createdAt: string;
  report?: Report | null;
}

export interface AdminStats {
  totalUsers: number;
  totalCenters: number;
  totalReports: number;
  reportsByStatus: Record<ReportStatus, number>;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string | null;
  phoneNumber: string | null;
  photoUri: string | null;
  createdAt: string;
}

export interface AdminCenter {
  id: string;
  email: string;
  centerName: string;
  centerType: string;
  locationAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  phoneNumber: string | null;
  emergencyPhoneNumber: string | null;
  logoUri: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
