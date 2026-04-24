"use client";

import { useState, useEffect } from "react";
import type { Report, ReportUser, ReportStatus } from "@/lib/types";
import { updateReportStatus as updateReportStatusAction } from "@/app/actions/reports";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  MapPin,
  Calendar,
  User,
  Phone,
  Mail,
  Flame,
  Car,
  HelpCircle,
  Loader2,
  ExternalLink,
  LifeBuoy,
  Ambulance,
  ShieldAlert,
  FileText,
} from "lucide-react";

interface ReportModalProps {
  report: (Report & { reporter?: ReportUser }) | null;
  users: ReportUser[];
  open: boolean;
  onClose: () => void;
  onUpdate: (report: Report) => void;
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  police: ShieldAlert,
  medical: Ambulance,
  ambulance: Ambulance,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const statusColors: Record<string, string> = {
  Active: "bg-warning/10 text-warning-foreground",
  "In Progress": "bg-chart-3/10 text-chart-3",
  Resolved: "bg-success/10 text-success",
};

export function ReportModal({
  report,
  users,
  open,
  onClose,
  onUpdate,
}: ReportModalProps) {
  const [status, setStatus] = useState<ReportStatus>(
    report?.status || "Active",
  );
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);

  // Sync status when a different report is opened
  useEffect(() => {
    if (report) {
      setStatus(report.status);
      setNote(report.note ?? "");
    }
  }, [report?.id]);

  if (!report) return null;

  const reporter = users.find((user) => user.id === report.userId);
  const Icon = typeIcons[report.emergencyType?.toLowerCase()] || HelpCircle;
  const initials =
    reporter?.fullName
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const handleUpdateStatus = async () => {
    setUpdating(true);

    const result = await updateReportStatusAction(
      report.id,
      status,
      note,
    );

    if (!result.success) {
      toast.error(result.error || "Failed to update report");
      setUpdating(false);
      return;
    }

    const responseReport =
      result.report &&
      typeof result.report === "object" &&
      "id" in result.report
        ? (result.report as Report)
        : null;
    const updateData: Partial<Report> = responseReport ?? {
      status,
      note,
      updatedAt: new Date().toISOString(),
    };

    onUpdate({ ...report, ...updateData });
    toast.success("Report status updated");
    setUpdating(false);
  };

  const openInMaps = () => {
    if (report.latitude && report.longitude) {
      window.open(
        `https://www.google.com/maps?q=${report.latitude},${report.longitude}`,
        "_blank",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <div className="shrink-0 w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
              <Icon className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl">
                {report.emergencyType}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full ${statusColors[report.status] || "bg-muted text-muted-foreground"}`}
                >
                  {report.status}
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Details */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">
              Details
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {report.details}
            </p>
          </div>

          {report.note && (
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                <FileText className="h-4 w-4" />
                Note
              </div>
              <p className="text-sm text-muted-foreground">{report.note}</p>
            </div>
          )}

          <Separator />

          {/* Details Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Location */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <MapPin className="w-4 h-4" />
                Location
              </div>
              <p className="text-sm text-muted-foreground">
                {report.locationAddress || "Not specified"}
              </p>
              <p className="text-xs text-muted-foreground">
                Lat {report.latitude ?? "-"} / Lng {report.longitude ?? "-"}
              </p>
              {report.latitude && report.longitude && (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-primary"
                  onClick={openInMaps}
                >
                  Open in Maps
                  <ExternalLink className="w-3 h-3 ml-1" />
                </Button>
              )}
            </div>

            {/* Date */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calendar className="w-4 h-4" />
                Reported
              </div>
              <p className="text-sm text-muted-foreground">
                {format(new Date(report.createdAt), "MMMM d, yyyy 'at' h:mm a")}
              </p>
              <p className="text-xs text-muted-foreground">
                Updated{" "}
                {report.updatedAt
                  ? format(
                      new Date(report.updatedAt),
                      "MMMM d, yyyy 'at' h:mm a",
                    )
                  : "not yet"}
              </p>
            </div>
          </div>

          <Separator />

          {/* Reporter Info */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">
              Reporter Information
            </h4>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
              <Avatar className="w-12 h-12">
                <AvatarImage src={reporter?.photoUri || undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    {reporter?.fullName || "Unknown"}
                  </span>
                </div>
                {reporter?.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`mailto:${reporter?.email}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {reporter?.email}
                    </a>
                  </div>
                )}
                {reporter?.phoneNumber && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`tel:${reporter?.phoneNumber}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {reporter?.phoneNumber}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Update Status */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">
              Update Status
            </h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as ReportStatus)}
                >
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Internal Notes</Label>
                <Textarea
                  id="note"
                  placeholder="Team dispatched, caller updated..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={handleUpdateStatus}
            disabled={
              updating ||
              (status === report.status && note === (report.note ?? ""))
            }
          >
            {updating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Update Status
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
