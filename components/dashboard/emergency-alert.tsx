"use client";

import { useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Report, ReportUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Flame,
  ShieldAlert,
  Car,
  HelpCircle,
  Ambulance,
  LifeBuoy,
  MapPin,
  User,
  Phone,
  X,
  Siren,
} from "lucide-react";

interface EmergencyAlertProps {
  report: Report | null;
  users: ReportUser[];
  onDismiss: () => void;
  reportBasePath?: string;
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Ambulance,
  violence: ShieldAlert,
  crash: Car,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const typeColors: Record<string, string> = {
  fire: "text-orange-500",
  medical: "text-blue-500",
  violence: "text-red-500",
  crash: "text-yellow-500",
  "car crash": "text-yellow-500",
  rescue: "text-cyan-500",
  other: "text-muted-foreground",
};

// Generates a repeating alarm using Web Audio API — no audio file needed
function createAlarm(): () => void {
  if (typeof window === "undefined") return () => {};

  let stopped = false;
  let ctx: AudioContext | null = null;

  const beep = (startTime: number) => {
    if (!ctx || stopped) return;

    const frequencies = [880, 660, 880, 660];
    frequencies.forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.connect(gain);
      gain.connect(ctx!.destination);

      osc.type = "square";
      osc.frequency.value = freq;

      const t = startTime + i * 0.15;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.3, t + 0.01);
      gain.gain.linearRampToValueAtTime(0, t + 0.13);

      osc.start(t);
      osc.stop(t + 0.15);
    });
  };

  const start = () => {
    ctx = new AudioContext();
    let cycle = 0;
    const interval = setInterval(() => {
      if (stopped) {
        clearInterval(interval);
        return;
      }
      beep(ctx!.currentTime);
      cycle++;
      // Stop after 10 cycles (about 6 seconds) to avoid being too annoying
      if (cycle >= 10) clearInterval(interval);
    }, 600);
  };

  // Browsers require a user gesture before AudioContext works;
  // we start it immediately since this is triggered by a realtime event
  // which happens after user interaction with the page.
  start();

  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    stopped = true;
    if (ctx && ctx.state !== "closed") {
      ctx.close().catch(() => {});
    }
  };
}

export function EmergencyAlert({
  report,
  users,
  onDismiss,
  reportBasePath = "/center/reports",
}: EmergencyAlertProps) {
  const router = useRouter();
  const stopAlarmRef = useRef<(() => void) | null>(null);

  // Start alarm when a report appears
  useEffect(() => {
    if (!report) return;
    stopAlarmRef.current = createAlarm();
    return () => stopAlarmRef.current?.();
  }, [report]);

  const stopAlarm = useCallback(() => {
    stopAlarmRef.current?.();
    stopAlarmRef.current = null;
  }, []);

  const dismiss = useCallback(() => {
    stopAlarm();
    onDismiss();
  }, [stopAlarm, onDismiss]);

  const viewReport = useCallback(() => {
    stopAlarm();
    onDismiss();
    router.push(`${reportBasePath}?id=${report?.id}`);
  }, [stopAlarm, onDismiss, report, router]);

  if (!report) return null;

  const reporter = users.find((u) => u.id === report.userId);
  const typeKey =
    report.emergencyType?.toLowerCase() === "crash"
      ? "car crash"
      : report.emergencyType?.toLowerCase() ?? "other";
  const Icon = typeIcons[typeKey] || HelpCircle;
  const iconColor = typeColors[typeKey] || "text-muted-foreground";

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={dismiss}
      />

      {/* Alert card */}
      <div className="relative w-full max-w-md rounded-2xl border border-destructive/40 bg-background shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Pulsing red top bar */}
        <div className="h-1.5 w-full bg-destructive animate-pulse" />

        {/* Header */}
        <div className="flex items-start justify-between p-5 pb-3">
          <div className="flex items-center gap-3">
            {/* Siren icon — pulses */}
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-destructive/10 animate-pulse">
              <Siren className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-destructive">
                Incoming Emergency
              </p>
              <p className="text-lg font-bold text-foreground leading-tight">
                {report.emergencyType}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-muted-foreground"
            onClick={dismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Emergency type icon + details */}
        <div className="px-5 pb-4 space-y-3">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
            <div className={`shrink-0 ${iconColor}`}>
              <Icon className="w-8 h-8" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
              {report.details || "No details provided."}
            </p>
          </div>

          {/* Location */}
          {report.locationAddress && (
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
              <span className="text-foreground">{report.locationAddress}</span>
            </div>
          )}

          {/* Reporter */}
          {reporter && (
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 shrink-0 text-muted-foreground" />
              <span className="text-foreground">
                {reporter.fullName || "Unknown reporter"}
              </span>
              {reporter.phoneNumber && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <Phone className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                  <span className="text-muted-foreground">
                    {reporter.phoneNumber}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 px-5 pb-5">
          <Button
            className="flex-1 bg-destructive hover:bg-destructive/90 text-destructive-foreground"
            onClick={viewReport}
          >
            View Report
          </Button>
          <Button variant="outline" className="flex-1" onClick={dismiss}>
            Dismiss
          </Button>
        </div>
      </div>
    </div>
  );
}
