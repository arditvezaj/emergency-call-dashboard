"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { normalizeReportType, REPORT_TYPE_LABELS } from "@/lib/center-scope";
import type { Report, ReportStatus, ReportUser } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportModal } from "./report-modal";
import { format } from "date-fns";
import {
  Ambulance,
  Car,
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  HelpCircle,
  LifeBuoy,
  Loader2,
  Search,
  Shield,
} from "lucide-react";

const PAGE_SIZE = 10;

interface ReportsTableProps {
  reports: Report[];
  users: ReportUser[];
  total?: number;
  error?: string | null;
  basePath?: string;
  lockedEmergencyTypes?: string[];
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  "car crash": Car,
  crash: Car,
  violence: Shield,
  medical: Ambulance,
  rescue: LifeBuoy,
  other: HelpCircle,
};

const statusColors: Record<string, string> = {
  Active: "bg-warning/10 text-warning-foreground",
  "In Progress": "bg-chart-3/10 text-chart-3",
  Resolved: "bg-success/10 text-success",
};

function getTypeKey(type?: string | null) {
  return type?.toLowerCase() ?? "";
}

export function ReportsTable({
  reports: initialReports,
  users,
  total = initialReports.length,
  error,
  basePath = "/center/reports",
  lockedEmergencyTypes = [],
}: ReportsTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<
    (Report & { reporter?: ReportUser }) | null
  >(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setReports(initialReports);
  }, [initialReports]);

  useEffect(() => {
    const reportId = searchParams.get("id");
    if (!reportId) return;

    const report = reports.find((r) => r.id === reportId);
    if (report) {
      const reporter = users.find((user) => user.id === report.userId);
      setSelectedReport({ ...report, reporter });
      setModalOpen(true);
    }
  }, [reports, searchParams, users]);

  const lockedTypeKeys = lockedEmergencyTypes
    .map((type) => normalizeReportType(type))
    .filter((type): type is string => Boolean(type));
  const lockedTypeLabel =
    lockedTypeKeys.length > 0
      ? lockedTypeKeys
          .map((type) => REPORT_TYPE_LABELS[type] ?? type)
          .join(", ")
      : null;
  const displayTotal = lockedTypeKeys.length > 0 ? filteredCount(reports) : total;

  const filtered = useMemo(() => {
    let result = lockedTypeKeys.length
      ? reports.filter(
          (report) =>
            lockedTypeKeys.includes(
              normalizeReportType(report.emergencyType) ?? "",
            ),
        )
      : reports;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (report) =>
          report.emergencyType?.toLowerCase().includes(q) ||
          report.locationAddress?.toLowerCase().includes(q) ||
          report.details?.toLowerCase().includes(q) ||
          report.note?.toLowerCase().includes(q) ||
          users
            .find((user) => user.id === report.userId)
            ?.fullName?.toLowerCase()
            .includes(q) ||
          users
            .find((user) => user.id === report.userId)
            ?.email?.toLowerCase()
            .includes(q),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((report) => report.status === statusFilter);
    }

    return result;
  }, [lockedTypeKeys, reports, search, statusFilter, users]);

  function filteredCount(source: Report[]) {
    return source.filter((report) =>
      lockedTypeKeys.includes(normalizeReportType(report.emergencyType) ?? ""),
    ).length;
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const updateQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    params.set("page", updates.page ?? "1");
    params.set("limit", String(PAGE_SIZE));

    startTransition(() => {
      router.push(`${basePath}?${params.toString()}`, { scroll: false });
    });
  };

  const handleReportClick = (report: Report & { reporter?: ReportUser }) => {
    const reporter = users.find((user) => user.id === report.userId);
    const params = new URLSearchParams(searchParams.toString());
    params.set("id", report.id);
    setSelectedReport({ ...report, reporter });
    setModalOpen(true);
    router.push(`${basePath}?${params.toString()}`, { scroll: false });
  };

  const handleCloseModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("id");
    setModalOpen(false);
    setSelectedReport(null);
    router.push(
      params.size ? `${basePath}?${params.toString()}` : basePath,
      { scroll: false },
    );
  };

  const handleUpdateReport = (updatedReport: Report) => {
    setReports((prev) =>
      prev.map((report) =>
        report.id === updatedReport.id
          ? { ...report, ...updatedReport }
          : report,
      ),
    );

    setSelectedReport((prev) =>
      prev?.id === updatedReport.id ? { ...prev, ...updatedReport } : prev,
    );
    startTransition(() => router.refresh());
  };

  return (
    <>
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">
              Reports
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({displayTotal} total)
              </span>
            </CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search reports..."
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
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
                    updateQuery({ status: value });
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
                {lockedTypeLabel && (
                  <div className="flex h-10 w-full items-center rounded-md border border-input bg-background px-3 text-sm text-muted-foreground sm:w-64">
                    {lockedTypeLabel}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {error ? (
            <div className="p-6 text-sm text-destructive">{error}</div>
          ) : (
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-muted-foreground"
                      >
                        {isPending ? "Loading reports..." : "No reports found"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    paged.map((report) => {
                      const typeKey = getTypeKey(report.emergencyType);
                      const Icon = typeIcons[typeKey] ?? HelpCircle;
                      const reporter = users.find(
                        (user) => user.id === report.userId,
                      );

                      return (
                        <TableRow
                          key={report.id}
                          className="cursor-pointer"
                          onClick={() => handleReportClick(report)}
                        >
                          <TableCell>
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                              <Icon className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm font-medium">
                              {report.emergencyType}
                            </p>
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
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}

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
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || isPending}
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
                disabled={page === totalPages || isPending}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ReportModal
        report={selectedReport}
        users={users}
        open={modalOpen}
        onClose={handleCloseModal}
        onUpdate={handleUpdateReport}
      />
    </>
  );
}
