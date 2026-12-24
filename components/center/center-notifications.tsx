"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LocalTime } from "@/components/local-time";
import { useLive } from "@/components/live/live-provider";
import { typeIcon } from "@/lib/report-utils";

export function CenterNotifications() {
  const { notifications, unread, markRead, markAllRead } = useLive();

  if (notifications.length === 0) {
    return (
      <Card className="border-border">
        <CardContent className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <Bell className="mb-3 h-10 w-10 opacity-40" />
          <p className="text-sm">No notifications yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {unread > 0 && (
        <div className="flex items-center justify-between">
          <Badge variant="secondary">{unread} unread</Badge>
          <Button variant="outline" size="sm" onClick={markAllRead}>
            Mark all as read
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {notifications.map((n) => {
          const Icon = typeIcon(n.report?.emergencyType);
          return (
            <Card
              key={n.id}
              className={
                n.is_read
                  ? "border-border"
                  : "border-primary/20 bg-primary/5"
              }
            >
              <CardContent className="flex items-start gap-4 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {n.message}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <LocalTime value={n.createdAt} pattern="relative" />
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {n.report_id && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/center/reports?id=${n.report_id}`}>
                        View
                      </Link>
                    </Button>
                  )}
                  {!n.is_read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markRead(n.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
