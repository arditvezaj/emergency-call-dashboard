"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Notification, Report } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Bell,
  AlertTriangle,
  Flame,
  Car,
  HelpCircle,
  LifeBuoy,
  ShieldAlert,
  Ambulance,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import Link from "next/link";
import { isReportInCenterScope } from "@/lib/center-scope";

interface NotificationBellProps {
  centerId: string;
  centerType?: string | null;
  reportBasePath?: string;
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Ambulance,
  violence: ShieldAlert,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const priorityColors: Record<string, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-chart-2 text-white",
  medium: "bg-warning text-warning-foreground",
  low: "bg-muted text-muted-foreground",
};

export function NotificationBell({
  centerId,
  centerType,
  reportBasePath = "/center/reports",
}: NotificationBellProps) {
  const [notifications, setNotifications] = useState<
    (Notification & { report?: Report })[]
  >([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    // Fetch initial notifications
    const fetchNotifications = async () => {
      const { data } = await supabase
        .from("notifications")
        .select(
          `
          *,
          report:reports(*)
        `,
        )
        .eq("center_id", centerId)
        .order("createdAt", { ascending: false })
        .limit(20);

      if (data) {
        const scopedNotifications = data.filter((notification) =>
          isReportInCenterScope(notification.report, centerType),
        );
        setNotifications(scopedNotifications);
        setUnreadCount(scopedNotifications.filter((n) => !n.is_read).length);
      }
    };

    fetchNotifications();

    // Subscribe to realtime notifications
    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `center_id=eq.${centerId}`,
        },
        async (payload) => {
          const newNotification = payload.new as Notification;

          // Fetch the associated report
          const { data: report } = await supabase
            .from("reports")
            .select("*")
            .eq("id", newNotification.report_id)
            .single();

          const fullNotification = { ...newNotification, report };

          if (!isReportInCenterScope(report, centerType)) {
            return;
          }

          setNotifications((prev) => [fullNotification, ...prev].slice(0, 20));
          setUnreadCount((prev) => prev + 1);

          // Show toast notification
          toast.warning(newNotification.title, {
            description: newNotification.message,
            action: {
              label: "View",
              onClick: () => {
                window.location.href = `${reportBasePath}?id=${newNotification.report_id}`;
              },
            },
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [centerId, centerType, reportBasePath, supabase]);

  const markAsRead = async (id: string) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);

    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("center_id", centerId)
      .eq("is_read", false);

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-medium">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-auto py-1 px-2"
              onClick={markAllAsRead}
            >
              Mark all read
            </Button>
          )}
        </div>
        <ScrollArea className="h-80">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notification) => {
                const Icon = notification.report?.emergencyType
                  ? typeIcons[notification.report.emergencyType] ||
                    AlertTriangle
                  : AlertTriangle;

                return (
                  <Link
                    key={notification.id}
                    href={`${reportBasePath}?id=${notification.report_id}`}
                    onClick={() => {
                      if (!notification.is_read) {
                        markAsRead(notification.id);
                      }
                      setOpen(false);
                    }}
                    className={`flex gap-3 p-4 hover:bg-muted/50 transition-colors ${
                      !notification.is_read ? "bg-primary/5" : ""
                    }`}
                  >
                    <div
                      className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {notification.title}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    {!notification.is_read && (
                      <div className="shrink-0 w-2 h-2 rounded-full bg-primary mt-2" />
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
