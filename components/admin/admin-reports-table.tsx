"use client";

import { useEffect, useMemo, useState } from "react";
import { deleteAdminReport, updateAdminReport } from "@/app/actions/admin";
import type { Report, ReportStatus, ReportUser } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Ambulance,
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Filter,
  Flame,
  HelpCircle,
  LifeBuoy,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  Trash2,
  User,
} from "lucide-react";

const PAGE_SIZE = 10;

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Ambulance,
  violence: ShieldAlert,
  "car crash": Car,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const statusColors: Record<string, string> = {
  Active: "bg-warning/10 text-warning-foreground",
  "In Progress": "bg-chart-3/10 text-chart-3",
  Resolved: "bg-success/10 text-success",
};

interface AdminReportsTableProps {
  reports: Report[];
  users: ReportUser[];
  total: number;
}

export function AdminReportsTable({
  reports: initialReports,
  users,
  total,
}: AdminReportsTableProps) {
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const emergencyTypes = useMemo(() => {
    const byNormalizedType = new Map<string, string>();

    reports.forEach((report) => {
      const type = report.emergencyType?.trim();
      if (!type) return;

      const normalizedType = type.toLowerCase();
      if (!byNormalizedType.has(normalizedType)) {
        byNormalizedType.set(normalizedType, type);
      }
    });

    return Array.from(byNormalizedType.entries()).sort(([, a], [, b]) =>
      a.localeCompare(b),
    );
  }, [reports]);

  const filtered = useMemo(() => {
    let result = reports;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (report) =>
          report.emergencyType?.toLowerCase().includes(q) ||
          report.details?.toLowerCase().includes(q) ||
          report.locationAddress?.toLowerCase().includes(q) ||
          users
            .find((u) => u.id === report.userId)
            ?.fullName?.toLowerCase()
            .includes(q) ||
          users
            .find((u) => u.id === report.userId)
            ?.email?.toLowerCase()
            .includes(q),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((report) => report.status === statusFilter);
    }

    if (typeFilter !== "all") {
      result = result.filter(
        (report) => report.emergencyType?.toLowerCase() === typeFilter,
      );
    }

    return result;
  }, [reports, search, statusFilter, typeFilter, users]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleOpenReport = (report: Report) => {
    setSelectedReport(report);
    setModalOpen(true);
  };

  const handleUpdateReport = (updatedReport: Report) => {
    setReports((prev) =>
      prev.map((report) =>
        report.id === updatedReport.id
          ? { ...report, ...updatedReport }
          : report,
      ),
    );

    if (selectedReport?.id === updatedReport.id) {
      setSelectedReport({ ...selectedReport, ...updatedReport });
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    setDeleting(reportId);

    const result = await deleteAdminReport(reportId);
    if (!result.success) {
      toast.error(result.error ?? "Failed to delete report");
      setDeleting(null);
      return;
    }

    setReports((prev) => prev.filter((report) => report.id !== reportId));
    if (selectedReport?.id === reportId) {
      setSelectedReport(null);
      setModalOpen(false);
    }
    toast.success("Report deleted");
    setDeleting(null);
  };

  return (
    <>
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">
              Reports
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({total} total)
              </span>
            </CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 sm:w-64"
                />
              </div>
              <div className="flex gap-2">
                <Select
                  value={statusFilter}
                  onValueChange={(value) => {
                    setStatusFilter(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-40">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={typeFilter}
                  onValueChange={(value) => {
                    setTypeFilter(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {emergencyTypes.map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12" />
                  <TableHead>Type</TableHead>
                  <TableHead>Reporter</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-16 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No reports found
                    </TableCell>
                  </TableRow>
                ) : (
                  paged.map((report) => {
                    const Icon =
                      typeIcons[report.emergencyType?.toLowerCase()] ??
                      HelpCircle;
                    const reporter = users.find((u) => u.id == report.userId);

                    return (
                      <TableRow
                        key={report.id}
                        className="cursor-pointer"
                        onClick={() => handleOpenReport(report)}
                      >
                        <TableCell>
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium text-sm">
                            {report.emergencyType}
                          </p>
                          {/* <p className="line-clamp-1 text-xs text-muted-foreground">
                            {report.details}
                          </p> */}
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">
                            {reporter?.fullName ?? "Unknown"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-44 truncate text-sm text-muted-foreground">
                            {report.locationAddress ?? "-"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs ${
                              statusColors[report.status] ??
                              "bg-muted text-muted-foreground"
                            }`}
                          >
                            {report.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(report.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                disabled={deleting === report.id}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent
                              onClick={(e) => e.stopPropagation()}
                            >
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete report?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete this{" "}
                                  <strong>{report.emergencyType}</strong>{" "}
                                  report. This cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className="bg-destructive hover:bg-destructive/90"
                                  onClick={() => handleDeleteReport(report.id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-muted-foreground">
              {filtered.length === 0
                ? "No results"
                : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(
                    page * PAGE_SIZE,
                    filtered.length,
                  )} of ${filtered.length} reports`}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                )
                .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                    acc.push("...");
                  }
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, idx) =>
                  p === "..." ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-sm text-muted-foreground"
                    >
                      ...
                    </span>
                  ) : (
                    <Button
                      key={p}
                      variant={page === p ? "default" : "outline"}
                      size="icon"
                      className="h-8 w-8 text-sm"
                      onClick={() => setPage(p as number)}
                    >
                      {p}
                    </Button>
                  ),
                )}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <AdminReportModal
        report={selectedReport}
        users={users}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedReport(null);
        }}
        onDelete={handleDeleteReport}
        onUpdate={handleUpdateReport}
      />
    </>
  );
}

function AdminReportModal({
  report,
  users,
  open,
  onClose,
  onDelete,
  onUpdate,
}: {
  report: Report | null;
  users: ReportUser[];
  open: boolean;
  onClose: () => void;
  onDelete: (reportId: string) => Promise<void>;
  onUpdate: (report: Report) => void;
}) {
  const [status, setStatus] = useState<ReportStatus>("Active");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!report) return;
    setStatus(report.status);
    setNote(report.note ?? "");
  }, [report]);

  if (!report) return null;

  const reporter = users.find((u) => u.id === report.userId);
  const Icon = typeIcons[report.emergencyType?.toLowerCase()] ?? HelpCircle;
  const initials =
    reporter?.fullName
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "?";

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      status,
      note: note.trim() || null,
    };
    const result = await updateAdminReport(report.id, payload);

    if (!result.success) {
      toast.error(result.error ?? "Failed to update report");
      setSaving(false);
      return;
    }

    onUpdate({
      ...report,
      ...payload,
      updatedAt: new Date().toISOString(),
    });
    toast.success("Report updated");
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(report.id);
    setDeleting(false);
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
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-muted">
              <Icon className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-xl">
                {report.emergencyType}
              </DialogTitle>
              <DialogDescription className="mt-1 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs ${
                    statusColors[report.status] ??
                    "bg-muted text-muted-foreground"
                  }`}
                >
                  {report.status}
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          <div>
            <h4 className="mb-2 text-sm font-medium text-foreground">
              Details
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {report.details}
            </p>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <MapPin className="h-4 w-4" />
                Location
              </div>
              <p className="text-sm text-muted-foreground">
                {report.locationAddress || "Not specified"}
              </p>
              {report.latitude && report.longitude && (
                <Button
                  variant="link"
                  size="sm"
                  className="h-auto p-0 text-primary"
                  onClick={openInMaps}
                >
                  Open in Maps
                  <ExternalLink className="ml-1 h-3 w-3" />
                </Button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Calendar className="h-4 w-4" />
                Reported
              </div>
              <p className="text-sm text-muted-foreground">
                {format(new Date(report.createdAt), "MMMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="mb-3 text-sm font-medium text-foreground">
              Reporter Information
            </h4>
            <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={reporter?.photoUri || undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">
                    {reporter?.fullName || "Unknown"}
                  </span>
                </div>
                {reporter?.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={`mailto:${reporter.email}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {reporter.email}
                    </a>
                  </div>
                )}
                {reporter?.phoneNumber && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <a
                      href={`tel:${reporter.phoneNumber}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {reporter.phoneNumber}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">
              Admin Actions
            </h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="admin-report-status">Status</Label>
                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value as ReportStatus)}
                >
                  <SelectTrigger id="admin-report-status">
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
                <Label htmlFor="admin-report-note">Internal Notes</Label>
                <Textarea
                  id="admin-report-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add notes about this report..."
                  rows={3}
                  className="resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete
          </Button>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
