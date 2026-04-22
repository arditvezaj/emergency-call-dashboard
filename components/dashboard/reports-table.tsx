"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Report, ReportUser } from "@/lib/types";
import {
  getReportTypesForCenter,
  isReportInCenterScope,
  REPORT_TYPE_LABELS,
} from "@/lib/center-scope";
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
  Search,
  ShieldAlert,
} from "lucide-react";

const PAGE_SIZE = 10;

interface ReportsTableProps {
  reports: Report[];
  users: ReportUser[];
  centerId: string;
  centerType?: string | null;
  basePath?: string;
}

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

export function ReportsTable({
  reports: initialReports,
  users,
  centerType,
  basePath = "/center/reports",
}: ReportsTableProps) {
  const [reports, setReports] = useState(initialReports);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedReport, setSelectedReport] = useState<
    (Report & { reporter?: ReportUser }) | null
  >(null);
  const [modalOpen, setModalOpen] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const reportId = searchParams.get("id");
    if (!reportId) return;

    const report = reports.find((r) => r.id === reportId);
    if (report) {
      setSelectedReport(report);
      setModalOpen(true);
    }
  }, [reports, searchParams]);

  useEffect(() => {
    const channel = supabase
      .channel("reports")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reports" },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            if (!isReportInCenterScope(payload.new as Report, centerType)) {
              return;
            }

            const { data: reporter } = await supabase
              .from("users")
              .select("id, fullName, email, phoneNumber, photoUri")
              .eq("id", payload.new.userId)
              .single();

            const newReport = { ...payload.new, reporter } as Report & {
              reporter?: ReportUser;
            };
            setReports((prev) => [newReport, ...prev]);
            return;
          }

          if (payload.eventType === "UPDATE") {
            const updatedReport = payload.new as Report;
            setReports((prev) => {
              if (!isReportInCenterScope(updatedReport, centerType)) {
                return prev.filter((r) => r.id !== updatedReport.id);
              }

              return prev.map((r) =>
                r.id === updatedReport.id ? { ...r, ...updatedReport } : r,
              );
            });
            return;
          }

          if (payload.eventType === "DELETE") {
            setReports((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [centerType, supabase]);

  const filteredReports = useMemo(() => {
    let result = reports;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.emergencyType?.toLowerCase().includes(q) ||
          r.details?.toLowerCase().includes(q) ||
          r.reporter?.fullName?.toLowerCase().includes(q) ||
          r.locationAddress?.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((r) => r.status === statusFilter);
    }

    return result;
  }, [reports, search, statusFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const pagedReports = filteredReports.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  const handleReportClick = (report: Report & { reporter?: ReportUser }) => {
    const reporter = users.find((user) => user.id === report.userId);
    setSelectedReport({ ...report, reporter });
    setModalOpen(true);
    router.push(`${basePath}?id=${report.id}`, { scroll: false });
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedReport(null);
    router.push(basePath, { scroll: false });
  };

  const handleUpdateReport = (updatedReport: Report) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === updatedReport.id ? { ...r, ...updatedReport } : r,
      ),
    );

    if (selectedReport?.id === updatedReport.id) {
      setSelectedReport({ ...selectedReport, ...updatedReport });
    }
  };

  return (
    <>
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">All Reports</CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 sm:w-64"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-36">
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
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedReports.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No reports found
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedReports.map((report) => {
                    const Icon =
                      typeIcons[report.emergencyType?.toLowerCase()] ||
                      HelpCircle;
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
                          <p className="font-medium">{report.emergencyType}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">
                            {reporter?.fullName || "Unknown"}
                          </p>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {format(new Date(report.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <p className="max-w-40 truncate text-sm text-muted-foreground">
                            {report.locationAddress || "-"}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs ${
                              statusColors[report.status] ||
                              "bg-muted text-muted-foreground"
                            }`}
                          >
                            {report.status}
                          </span>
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
              {filteredReports.length === 0
                ? "No results"
                : `${(page - 1) * PAGE_SIZE + 1}-${Math.min(
                    page * PAGE_SIZE,
                    filteredReports.length,
                  )} of ${filteredReports.length} reports`}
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
