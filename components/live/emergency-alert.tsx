"use client";

import { useRef } from "react";
import { MapPin, Phone, Siren, VolumeX } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/reports/badges";
import { typeIcon } from "@/lib/report-utils";
import type { Notification } from "@/lib/types";

interface EmergencyAlertProps {
  alert: Notification;
  waiting: number;
  soundReady: boolean;
  onAcknowledge: (alert: Notification, openReport: boolean) => void;
}

/** Stays on screen, and keeps ringing, until somebody acknowledges it. */
export function EmergencyAlert({
  alert,
  waiting,
  soundReady,
  onAcknowledge,
}: EmergencyAlertProps) {
  const viewButton = useRef<HTMLButtonElement>(null);
  const report = alert.report;
  const Icon = typeIcon(report?.emergencyType);

  return (
    // A dialog, so it also works on top of an open report
    <AlertDialog open>
      <AlertDialogContent
        className="block overflow-hidden rounded-2xl border-destructive/40 p-0 sm:max-w-md"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          viewButton.current?.focus();
        }}
      >
        <div className="h-1.5 w-full animate-pulse bg-destructive" />

        <div className="flex items-center gap-3 p-5 pb-3">
          <div className="flex h-10 w-10 animate-pulse items-center justify-center rounded-full bg-destructive/10">
            <Siren className="h-5 w-5 text-destructive" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-destructive">
              Incoming Emergency
            </p>
            <AlertDialogTitle className="text-lg font-bold leading-tight">
              {alert.title}
            </AlertDialogTitle>
          </div>
          {waiting > 0 && (
            <span className="rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-destructive-foreground">
              +{waiting} more
            </span>
          )}
        </div>

        <div className="space-y-3 px-5 pb-4">
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
            <Icon className="h-8 w-8 shrink-0 text-destructive" />
            <AlertDialogDescription className="line-clamp-3 leading-relaxed">
              {report?.details || "No details provided."}
            </AlertDialogDescription>
          </div>
          {report?.severity && <SeverityBadge severity={report.severity} />}
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <span>{report?.locationAddress || "Unknown location"}</span>
          </div>
          {report?.reporter?.phoneNumber && (
            <a
              href={`tel:${report.reporter.phoneNumber}`}
              className="flex items-center gap-2 text-sm text-primary hover:underline"
            >
              <Phone className="h-4 w-4" />
              {report.reporter.phoneNumber}
            </a>
          )}
          {!soundReady && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <VolumeX className="h-4 w-4" />
              Your browser is blocking the alarm sound. Click anywhere to allow
              it.
            </p>
          )}
        </div>

        <div className="flex gap-2 px-5 pb-5">
          <Button
            ref={viewButton}
            className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={() => onAcknowledge(alert, true)}
          >
            View Report
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => onAcknowledge(alert, false)}
          >
            Acknowledge
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
