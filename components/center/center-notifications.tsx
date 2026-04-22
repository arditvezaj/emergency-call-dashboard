"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { markNotificationRead } from "@/app/actions/center";
import type { Notification } from "@/lib/types";
import { isReportInCenterScope } from "@/lib/center-scope";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  Flame,
  Ambulance,
  ShieldAlert,
  Car,
  LifeBuoy,
  HelpCircle,
  AlertTriangle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Ambulance,
  violence: ShieldAlert,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

interface CenterNotificationsProps {
  initialNotifications: Notification[];
  centerType?: string | null;
}

export function CenterNotifications({
  initialNotifications,
  centerType,
}: CenterNotificationsProps) {
  const [notifications, setNotifications] =
    useState<Notification[]>(initialNotifications);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel("center-notifications-page")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        async (payload) => {
          const notification = payload.new as Notification;
          const reportId = notification.report_id ?? notification.reportId;

          if (!reportId) {
            return;
          }

          const { data: report } = await supabase
            .from("reports")
            .select("*")
            .eq("id", reportId)
            .single();

          if (!isReportInCenterScope(report, centerType)) {
            return;
          }

          setNotifications((prev) => [
            { ...notification, report: report ?? undefined },
            ...prev,
          ]);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [centerType, supabase]);

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true, isRead: true } : n)),
    );
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter((n) => !(n.is_read || n.isRead));
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, is_read: true, isRead: true })),
    );
  };

  const unreadCount = notifications.filter(
    (n) => !(n.is_read || n.isRead),
  ).length;

  if (notifications.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Bell className="w-10 h-10 mb-3 opacity-40" />
          <p className="text-sm">No notifications yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex items-center justify-between">
          <Badge variant="secondary">{unreadCount} unread</Badge>
          <Button variant="outline" size="sm" onClick={handleMarkAllRead}>
            Mark all as read
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {notifications.map((n) => {
          const isRead = n.is_read || n.isRead;
          const reportType = n.report?.emergencyType?.toLowerCase();
          const Icon = reportType
            ? typeIcons[reportType] ?? AlertTriangle
            : AlertTriangle;

          return (
            <Card
              key={n.id}
              className={`border-border transition-colors ${!isRead ? "bg-primary/5 border-primary/20" : ""}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Icon className="w-5 h-5 text-muted-foreground" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium">{n.title}</p>
                      {!isRead && (
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {n.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(n.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {(n.report_id || n.reportId) && (
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          href={`/center/reports?id=${n.report_id ?? n.reportId}`}
                        >
                          View
                        </Link>
                      </Button>
                    )}
                    {!isRead && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleMarkRead(n.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
