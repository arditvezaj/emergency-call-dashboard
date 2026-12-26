"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/app/actions/reports";
import { useAuth } from "@/lib/auth-context";
import { homeFor } from "@/lib/session-client";
import { isOpen } from "@/lib/report-utils";
import type { Notification, Report } from "@/lib/types";
import { Alarm } from "./alarm";
import { EmergencyAlert } from "./emergency-alert";
import { readEvents } from "./event-stream";

const MAX_NOTIFICATIONS = 20;
const RECENT_MS = 24 * 60 * 60 * 1000;

interface LiveContextType {
  connected: boolean;
  soundReady: boolean;
  enableSound: () => void;
  notifications: Notification[];
  unread: number;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  /** Latest state of a report that changed; a new object for every event. */
  lastReport: Report | null;
}

const LiveContext = createContext<LiveContextType | null>(null);

export function useLive() {
  const context = useContext(LiveContext);
  if (!context) throw new Error("useLive must be used within LiveProvider");
  return context;
}

/**
 * Owns the single live connection of the dashboard: notifications, the alarm
 * queue and refreshing the page when reports change.
 */
export function LiveProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id;
  const role = user?.role ?? "center";
  const reportsPath = `${homeFor(role)}/reports`;

  const [connected, setConnected] = useState(true);
  const [soundReady, setSoundReady] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [alerts, setAlerts] = useState<Notification[]>([]);
  const [lastReport, setLastReport] = useState<Report | null>(null);
  const alarm = useRef<Alarm | null>(null);
  /** Ids already handled, so nothing rings or counts twice. */
  const seen = useRef<Set<string> | null>(null);

  // --- live connection

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const refreshSoon = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => router.refresh(), 400);
    };

    const ring = (incoming: Notification[]) => {
      const urgent = incoming.filter((n) => n.report && isOpen(n.report));
      if (urgent.length > 0) setAlerts((prev) => [...prev, ...urgent]);
    };

    /**
     * Loads the list and rings for what nobody acknowledged: everything missed
     * while disconnected and, after opening or reloading the page, recent
     * reports that nobody has started on.
     */
    const sync = async () => {
      const result = await getNotifications();
      if (controller.signal.aborted || !result.success) return;
      const { items, unread } = result.data;
      const previous = seen.current;
      const missed = items.filter(
        (n) =>
          !n.is_read &&
          (previous
            ? !previous.has(n.id)
            : n.report?.status === "Active" &&
              Date.now() - Date.parse(n.createdAt) < RECENT_MS),
      );
      ring(missed.reverse());
      seen.current = new Set([...(previous ?? []), ...items.map((n) => n.id)]);
      setNotifications(items);
      setUnread(unread);
    };

    const onNotification = (notification: Notification) => {
      seen.current ??= new Set();
      if (seen.current.has(notification.id)) return;
      seen.current.add(notification.id);

      setNotifications((prev) =>
        [notification, ...prev].slice(0, MAX_NOTIFICATIONS),
      );
      setUnread((count) => count + 1);
      if (notification.report && isOpen(notification.report)) {
        ring([notification]);
      } else {
        toast.info(notification.title, { description: notification.message });
      }
      refreshSoon();
    };

    const onReport = (report: Report) => {
      setLastReport(report);
      // Stop ringing once somebody handles it or it moved to another center
      const settled =
        report.status !== "Active" ||
        (role === "center" && report.centerId !== userId) ||
        (role === "admin" && report.centerId !== null);
      if (settled) {
        setAlerts((prev) => prev.filter((a) => a.report?.id !== report.id));
      }
      refreshSoon();
    };

    const run = async () => {
      let failures = 0;
      let first = true;
      while (!controller.signal.aborted) {
        const outcome = await readEvents(
          "/api/live",
          controller.signal,
          () => {
            failures = 0;
            setConnected(true);
            void sync();
            if (!first) refreshSoon();
            first = false;
          },
          ({ type, data }) => {
            if (type === "notification") onNotification(data as Notification);
            if (type === "report") onReport(data as Report);
          },
        );
        if (controller.signal.aborted) return;
        if (outcome === "unauthorized") {
          window.location.href = "/auth/expired";
          return;
        }
        // The API ends every stream after an hour; only warn when it is not
        // back within the first quick retry.
        if (failures > 0) setConnected(false);
        const delay = Math.min(1000 * 2 ** failures, 30_000);
        failures++;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    };
    void run();

    return () => {
      controller.abort();
      clearTimeout(refreshTimer);
    };
  }, [role, router, userId]);

  // --- alarm

  useEffect(() => {
    const instance = new Alarm(setSoundReady);
    alarm.current = instance;
    void instance.unlock();
    const unlock = () => void instance.unlock();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      instance.close();
    };
  }, []);

  const ringing = alerts.length > 0;
  useEffect(() => {
    if (!ringing) return;
    alarm.current?.start();
    const title = document.title;
    document.title = "🚨 EMERGENCY";
    return () => {
      alarm.current?.stop();
      document.title = title;
    };
  }, [ringing]);

  // --- actions

  const markRead = useCallback(
    async (id: string) => {
      const result = await markNotificationRead(id);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      );
      setUnread((count) => Math.max(0, count - 1));
    },
    [],
  );

  const markAllRead = useCallback(async () => {
    const result = await markAllNotificationsRead();
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnread(0);
  }, []);

  const acknowledge = (alert: Notification, openReport: boolean) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alert.id));
    void markRead(alert.id);
    if (openReport) router.push(`${reportsPath}?id=${alert.report_id}`);
  };

  const value = useMemo(
    () => ({
      connected,
      soundReady,
      enableSound: () => void alarm.current?.unlock(),
      notifications,
      unread,
      markRead,
      markAllRead,
      lastReport,
    }),
    [
      connected,
      soundReady,
      notifications,
      unread,
      markRead,
      markAllRead,
      lastReport,
    ],
  );

  return (
    <LiveContext.Provider value={value}>
      {children}
      {ringing && (
        <EmergencyAlert
          alert={alerts[0]}
          waiting={alerts.length - 1}
          soundReady={soundReady}
          onAcknowledge={acknowledge}
        />
      )}
    </LiveContext.Provider>
  );
}
