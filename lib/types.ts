export type ReportStatus = "Active" | "In Progress" | "Resolved";

// --- Auth ---

export interface AuthUser {
  id: string;
  email: string;
  role: "center" | "admin";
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

// --- Legacy Supabase types (kept for compatibility) ---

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

// --- Shared ---

export interface ReportUser {
  id: string;
  fullName: string;
  email?: string | null;
  phoneNumber?: string | null;
  photoUri?: string | null;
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
  centerId?: string | null;
  note?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  reporter?: ReportUser;
}

export interface Notification {
  id: string;
  center_id: string;
  centerId?: string;
  report_id: string;
  reportId?: string;
  title: string;
  message: string;
  is_read: boolean;
  isRead?: boolean;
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

// --- Admin ---

export interface AdminStats {
  totalUsers: number;
  totalCenters: number;
  totalReports: number;
  reportsByStatus: {
    Active: number;
    "In Progress": number;
    Resolved: number;
  };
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
  logoUri: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
