"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  ExternalLink,
  HeartPulse,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import {
  assignReport,
  deleteReport,
  getActiveCenters,
  getReport,
  updateReport,
} from "@/app/actions/reports";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { LocalTime } from "@/components/local-time";
import { useLive } from "@/components/live/live-provider";
import {
  SEVERITIES,
  distanceKm,
  hasLocation,
  isOpen,
  mapsUrl,
  typeIcon,
} from "@/lib/report-utils";
import type {
  AdminCenter,
  ReportDetails,
  ReportEvent,
  ReportStatus,
  Role,
  Severity,
} from "@/lib/types";
import { SeverityBadge, StatusBadge } from "./badges";

const EDITABLE_STATUSES: ReportStatus[] = ["Active", "In Progress", "Resolved"];

interface ReportDialogProps {
  id: string;
  role: Role;
  onClose: () => void;
}

export function ReportDialog({ id, role, onClose }: ReportDialogProps) {
  const { lastReport } = useLive();
  const [report, setReport] = useState<ReportDetails | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const result = await getReport(id);
    if (result.success) {
      setReport(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  // Somebody else changed this report, or the reporter moved
  useEffect(() => {
    if (lastReport?.id !== id) return;
    const timer = setTimeout(() => void load(), 400);
    return () => clearTimeout(timer);
  }, [id, lastReport, load]);

  const Icon = typeIcon(report?.emergencyType);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted">
              <Icon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="space-y-1.5 text-left">
              <DialogTitle className="text-xl">
                {report?.emergencyType ?? "Report"}
              </DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-wrap items-center gap-2">
                  {report ? (
                    <>
                      <StatusBadge status={report.status} />
                      <SeverityBadge severity={report.severity} />
                      <LocalTime value={report.createdAt} />
                    </>
                  ) : (
                    "Loading details"
                  )}
                </div>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <div role="alert" className="space-y-3 text-sm text-destructive">
            <p>
              {report ? "These details may be out of date: " : ""}
              {error}
            </p>
            <Button variant="outline" size="sm" onClick={load}>
              Try again
            </Button>
          </div>
        )}
        {!report && !error && (
          <Loader2 className="mx-auto my-16 h-8 w-8 animate-spin" />
        )}
        {report && (
          <div className="space-y-5">
            <Location report={report} />
            <ReporterCard report={report} />
            <MedicalId report={report} />
            <Section title="What happened">
              <p className="whitespace-pre-wrap text-sm">
                {report.details || "No details provided."}
              </p>
            </Section>
            <Separator />
            <UpdateForm report={report} onSaved={load} />
            {role === "admin" && (
              <AssignForm report={report} onAssigned={load} />
            )}
            <Separator />
            <Timeline events={report.timeline} />
            {role === "admin" && (
              <DeleteButton report={report} onDeleted={onClose} />
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
      {children}
    </section>
  );
}

function Location({ report }: { report: ReportDetails }) {
  const known = hasLocation(report);
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border p-4">
      <MapPin className="mt-1 h-5 w-5 shrink-0 text-destructive" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-lg font-semibold leading-snug">
          {report.locationAddress || "No address"}
        </p>
        {known ? (
          <p className="text-sm text-muted-foreground">
            {report.latitude}, {report.longitude}
            {report.locationAccuracy != null &&
              ` · accurate to about ${Math.round(report.locationAccuracy)} m`}
          </p>
        ) : (
          <p className="text-sm font-medium text-destructive">
            GPS location unknown. Call the reporter.
          </p>
        )}
      </div>
      {known && (
        <Button variant="outline" size="sm" asChild>
          <a href={mapsUrl(report)} target="_blank" rel="noreferrer">
            Open map
            <ExternalLink className="ml-2 h-3 w-3" />
          </a>
        </Button>
      )}
    </div>
  );
}

function ReporterCard({ report }: { report: ReportDetails }) {
  const { reporter, emergencyContacts = [] } = report;
  if (!reporter) {
    return (
      <Section title="Reporter">
        <p className="text-sm">The reporter&apos;s account was deleted.</p>
      </Section>
    );
  }
  return (
    <Section title="Reporter">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{reporter.fullName || "Unknown name"}</p>
          {reporter.email && (
            <a
              href={`mailto:${reporter.email}`}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {reporter.email}
            </a>
          )}
        </div>
        {reporter.phoneNumber && (
          <Button asChild>
            <a href={`tel:${reporter.phoneNumber}`}>
              <Phone className="mr-2 h-4 w-4" />
              Call {reporter.phoneNumber}
            </a>
          </Button>
        )}
      </div>
      {emergencyContacts.length > 0 && (
        <ul className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
          {emergencyContacts.map((contact) => (
            <li
              key={`${contact.name}-${contact.phoneNumber}`}
              className="flex justify-between gap-3"
            >
              <span>
                {contact.name}
                {contact.relationship && (
                  <span className="text-muted-foreground">
                    {" "}
                    ({contact.relationship})
                  </span>
                )}
              </span>
              <a
                href={`tel:${contact.phoneNumber}`}
                className="text-primary hover:underline"
              >
                {contact.phoneNumber}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function MedicalId({ report }: { report: ReportDetails }) {
  const { reporter } = report;
  if (!reporter || !isOpen(report)) return null;

  const list = (values?: string[] | null) =>
    values?.filter((value) => value && value !== "None").join(", ");
  const allergies = list(reporter.allergies);
  const facts = [
    ["Blood type", reporter.bloodType],
    ["Conditions", list(reporter.conditions)],
    ["Medication", reporter.medications],
    [
      "Date of birth",
      reporter.dateOfBirth && reporter.dateOfBirth.slice(0, 10),
    ],
    ["Height", reporter.height && `${reporter.height} cm`],
    ["Weight", reporter.weight && `${reporter.weight} kg`],
  ].filter(([, value]) => value);

  return (
    <Section title="Medical ID of the reporter">
      {allergies && (
        <p className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm font-semibold text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          Allergies: {allergies}
        </p>
      )}
      {facts.length > 0 ? (
        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        !allergies && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <HeartPulse className="h-4 w-4" />
            Not filled in
          </p>
        )
      )}
      <p className="text-xs text-muted-foreground">
        The person in need may be someone else. Ask before relying on this.
      </p>
    </Section>
  );
}

function UpdateForm({
  report,
  onSaved,
}: {
  report: ReportDetails;
  onSaved: () => Promise<void>;
}) {
  // Only what was edited here, so live updates still show in untouched fields
  const [draft, setDraft] = useState<{
    status?: ReportStatus;
    severity?: Severity;
    note?: string;
  }>({});
  const [saving, setSaving] = useState(false);

  if (report.status === "Cancelled") {
    return (
      <p className="text-sm text-muted-foreground">
        The reporter cancelled this report, so it can no longer be changed.
      </p>
    );
  }

  const changes = {
    ...(draft.status && draft.status !== report.status
      ? { status: draft.status }
      : {}),
    ...(draft.severity && draft.severity !== report.severity
      ? { severity: draft.severity }
      : {}),
    ...(draft.note !== undefined && draft.note !== (report.note ?? "")
      ? { note: draft.note }
      : {}),
  };

  const save = async () => {
    setSaving(true);
    const result = await updateReport(report.id, changes);
    if (result.success) {
      setDraft({});
      toast.success("Report updated");
    } else {
      toast.error(result.error);
    }
    await onSaved();
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="report-status">Status</Label>
          <Select
            value={draft.status ?? report.status}
            onValueChange={(status) =>
              setDraft((prev) => ({ ...prev, status: status as ReportStatus }))
            }
          >
            <SelectTrigger id="report-status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EDITABLE_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="report-severity">Severity</Label>
          <Select
            value={draft.severity ?? report.severity ?? "medium"}
            onValueChange={(severity) =>
              setDraft((prev) => ({ ...prev, severity: severity as Severity }))
            }
          >
            <SelectTrigger id="report-severity" className="w-full capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SEVERITIES.map((severity) => (
                <SelectItem
                  key={severity}
                  value={severity}
                  className="capitalize"
                >
                  {severity}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="report-note">Message to reporter</Label>
        <Textarea
          id="report-note"
          rows={2}
          className="resize-none"
          placeholder="For example: Ambulance is 5 minutes away"
          value={draft.note ?? report.note ?? ""}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, note: e.target.value }))
          }
        />
        <p className="text-xs text-muted-foreground">
          The reporter sees this in the app.
        </p>
      </div>
      <Button
        onClick={save}
        disabled={saving || Object.keys(changes).length === 0}
      >
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save changes
      </Button>
    </div>
  );
}

function AssignForm({
  report,
  onAssigned,
}: {
  report: ReportDetails;
  onAssigned: () => Promise<void>;
}) {
  const [centers, setCenters] = useState<AdminCenter[] | null>(null);
  const [selected, setSelected] = useState("");
  const [saving, setSaving] = useState(false);
  const open = isOpen(report);

  useEffect(() => {
    if (!open) return;
    void getActiveCenters().then((result) => {
      if (result.success) setCenters(result.data);
      else toast.error(result.error);
    });
  }, [open]);

  if (!open) {
    return (
      <p className="text-sm text-muted-foreground">
        Center: {report.center?.centerName ?? "none"}
      </p>
    );
  }

  const options = (centers ?? [])
    .filter((center) => center.id !== report.centerId)
    .map((center) => ({
      ...center,
      km:
        hasLocation(report) &&
        center.latitude != null &&
        center.longitude != null
          ? distanceKm(report, {
              latitude: center.latitude,
              longitude: center.longitude,
            })
          : null,
    }))
    .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));

  const assign = async () => {
    setSaving(true);
    const result = await assignReport(report.id, selected);
    if (result.success) {
      setSelected("");
      toast.success("Report assigned");
    } else {
      toast.error(result.error);
    }
    await onAssigned();
    setSaving(false);
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="report-center">
        {report.center ? (
          `Assigned to ${report.center.centerName}. Move to`
        ) : (
          <span className="text-destructive">Unassigned. Assign to center</span>
        )}
      </Label>
      <div className="flex gap-2">
        <Select value={selected} onValueChange={setSelected}>
          <SelectTrigger id="report-center" className="min-w-0 flex-1">
            <SelectValue
              placeholder={
                centers === null
                  ? "Loading centers…"
                  : options.length === 0
                    ? "No other active center"
                    : "Choose a center"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {options.map((center) => (
              <SelectItem key={center.id} value={center.id}>
                {center.centerName} ({center.centerType}
                {center.km != null && `, ${center.km.toFixed(1)} km`})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={assign} disabled={!selected || saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Assign
        </Button>
      </div>
    </div>
  );
}

function describe(event: ReportEvent) {
  switch (event.type) {
    case "created":
      return "Report received";
    case "assigned":
      return "Assigned to a center";
    case "location_updated":
      return "Reporter sent a new location";
    case "cancelled":
      return "Cancelled by the reporter";
    case "status_changed":
      return `${event.fromStatus} → ${event.toStatus}`;
  }
}

function Timeline({ events }: { events: ReportEvent[] }) {
  return (
    <Section title="Timeline">
      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground">No history recorded</p>
      ) : (
        <ol className="space-y-3 border-l border-border pl-4">
          {events.map((event, index) => (
            <li key={index} className="text-sm">
              <p className="font-medium">{describe(event)}</p>
              {event.note && (
                <p className="text-muted-foreground">“{event.note}”</p>
              )}
              <p className="text-xs text-muted-foreground">
                <LocalTime
                  value={event.createdAt}
                  pattern="MMM d, HH:mm:ss"
                />
              </p>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

function DeleteButton({
  report,
  onDeleted,
}: {
  report: ReportDetails;
  onDeleted: () => void;
}) {
  const remove = async () => {
    const result = await deleteReport(report.id);
    if (result.success) {
      toast.success("Report deleted");
      onDeleted();
    } else {
      toast.error(result.error);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete report
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this report?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes the {report.emergencyType} report and its
            timeline. It cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive hover:bg-destructive/90"
            onClick={remove}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
