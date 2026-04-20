export type ReportStatus = "Active" | "In Progress" | "Resolved";

export interface EmergencyCenter {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  logo_uri: string | null;
  timezone: string;
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

// Joined from the users table via userId
export interface ReportUser {
  id: string;
  fullName: string;
  email?: string | null;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
}

export interface Report {
  id: string;
  emergencyType: string;
  latitude: number | null;
  longitude: number | null;
  locationAddress: string | null;
  details: string;
  status: ReportStatus;
  userId: string;
  createdAt: string;
  updatedAt?: string | null;
  reporter?: ReportUser;
}

export interface Notification {
  id: string;
  center_id: string;
  report_id: string;
  title: string;
  message: string;
  is_read: boolean;
  createdAt: string;
  report?: Report;
}

export interface DashboardStats {
  totalReports: number;
  activeReports: number;
  resolvedReports: number;
  reportsByType: { type: string; count: number }[];
  reportsByStatus: { status: ReportStatus; count: number }[];
  reportsOverTime: { date: string; count: number }[];
}
