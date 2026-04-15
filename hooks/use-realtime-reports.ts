"use client"

import { useEffect, useState, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Report, Notification } from "@/lib/types"
import { toast } from "sonner"

export function useRealtimeReports(centerId?: string) {
  const [reports, setReports] = useState<Report[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  const fetchReports = useCallback(async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("reports")
        .select(`
          *,
          reporter:reporters(*)
        `)
        .order("created_at", { ascending: false })
        .limit(100)

      if (error) throw error
      setReports(data || [])
    } catch (error) {
      console.error("Error fetching reports:", error)
    } finally {
      setIsLoading(false)
    }
  }, [supabase])

  const fetchNotifications = useCallback(async () => {
    if (!centerId) return
    
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("center_id", centerId)
        .order("created_at", { ascending: false })
        .limit(50)

      if (error) throw error
      setNotifications(data || [])
    } catch (error) {
      console.error("Error fetching notifications:", error)
    }
  }, [supabase, centerId])

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId)

      if (error) throw error
      
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        )
      )
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  const markAllNotificationsAsRead = async () => {
    if (!centerId) return
    
    try {
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("center_id", centerId)
        .eq("is_read", false)

      if (error) throw error
      
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true }))
      )
    } catch (error) {
      console.error("Error marking all notifications as read:", error)
    }
  }

  const updateReportStatus = async (reportId: string, status: string) => {
    try {
      const { error } = await supabase
        .from("reports")
        .update({ status })
        .eq("id", reportId)

      if (error) throw error
      
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId ? { ...r, status } : r
        )
      )
      
      toast.success(`Report status updated to ${status}`)
    } catch (error) {
      console.error("Error updating report status:", error)
      toast.error("Failed to update report status")
    }
  }

  useEffect(() => {
    fetchReports()
    fetchNotifications()

    // Subscribe to new reports
    const reportsChannel = supabase
      .channel("reports-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "reports",
        },
        async (payload) => {
          // Fetch the complete report with reporter info
          const { data: newReport } = await supabase
            .from("reports")
            .select(`*, reporter:reporters(*)`)
            .eq("id", payload.new.id)
            .single()

          if (newReport) {
            setReports((prev) => [newReport, ...prev])
            
            // Show toast notification
            const urgencyColors: Record<string, string> = {
              critical: "destructive",
              high: "warning",
              medium: "default",
              low: "default",
            }
            
            toast(`New ${newReport.urgency_level} Emergency Report`, {
              description: `${newReport.emergency_type}: ${newReport.description?.substring(0, 50)}...`,
            })
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "reports",
        },
        async (payload) => {
          const { data: updatedReport } = await supabase
            .from("reports")
            .select(`*, reporter:reporters(*)`)
            .eq("id", payload.new.id)
            .single()

          if (updatedReport) {
            setReports((prev) =>
              prev.map((r) => (r.id === updatedReport.id ? updatedReport : r))
            )
          }
        }
      )
      .subscribe()

    // Subscribe to notifications
    const notificationsChannel = supabase
      .channel("notifications-changes")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: centerId ? `center_id=eq.${centerId}` : undefined,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(reportsChannel)
      supabase.removeChannel(notificationsChannel)
    }
  }, [supabase, centerId, fetchReports, fetchNotifications])

  return {
    reports,
    notifications,
    isLoading,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    updateReportStatus,
    refetchReports: fetchReports,
  }
}
