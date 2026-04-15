export type ReportStatus = 'pending' | 'in_progress' | 'resolved' | 'dismissed'
export type ReportPriority = 'low' | 'medium' | 'high' | 'critical'
export type ReportType = 'fire' | 'medical' | 'crime' | 'accident' | 'natural_disaster' | 'other'

export interface EmergencyCenter {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  country: string
  postal_code: string
  logo_uri: string | null
  timezone: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Reporter {
  id: string
  full_name: string
  email: string
  phone: string | null
  avatar_url: string | null
  created_at: string
}

export interface Report {
  id: string
  reporter_id: string
  center_id: string
  type: ReportType
  priority: ReportPriority
  status: ReportStatus
  title: string
  description: string
  location_address: string | null
  latitude: number | null
  longitude: number | null
  image_urls: string[]
  created_at: string
  updated_at: string
  resolved_at: string | null
  reporter?: Reporter
}

export interface Notification {
  id: string
  center_id: string
  report_id: string
  title: string
  message: string
  is_read: boolean
  created_at: string
  report?: Report
}

export interface DashboardStats {
  totalReports: number
  pendingReports: number
  resolvedReports: number
  criticalReports: number
  reportsByType: { type: string; count: number }[]
  reportsByStatus: { status: string; count: number }[]
  reportsOverTime: { date: string; count: number }[]
}
