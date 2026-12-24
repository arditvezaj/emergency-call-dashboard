"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { LocalTime } from "@/components/local-time";
import {
  EMERGENCY_TYPES,
  SEVERITIES,
  STATUSES,
  isOpen,
  typeIcon,
} from "@/lib/report-utils";
import type { Paginated, Report, Role } from "@/lib/types";
import { SeverityBadge, StatusBadge } from "./badges";
import { ReportDialog } from "./report-dialog";

interface ReportsTableProps {
  result: Paginated<Report>;
  /** Open critical reports, shown above the list. */
  critical: Report[];
  role: Role;
}

export function ReportsTable({ result, critical, role }: ReportsTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const openId = searchParams.get("id");

  const navigate = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "all") params.delete(key);
      else params.set(key, value);
    }
    startTransition(() =>
      router.push(params.size ? `${pathname}?${params}` : pathname, {
        scroll: false,
      }),
    );
  };

  const query = search.trim().toLowerCase();
  const rows = query
    ? result.data.filter((report) =>
        [
          report.emergencyType,
          report.locationAddress,
          report.details,
          report.note,
          report.reporter?.fullName,
          report.reporter?.email,
          report.reporter?.phoneNumber,
        ].some((value) => value?.toLowerCase().includes(query)),
      )
    : result.data;
  const pages = Math.max(1, Math.ceil(result.total / result.limit));

  const filter = (
    key: string,
    label: string,
    options: { value: string; label: string }[],
  ) => (
    <Select
      value={searchParams.get(key) ?? "all"}
      onValueChange={(value) => navigate({ [key]: value, page: null })}
    >
      <SelectTrigger className="w-full sm:w-40" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}</SelectItem>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className="capitalize"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  const same = (values: string[]) =>
    values.map((value) => ({ value, label: value }));

  return (
    <div className="space-y-6">
      {critical.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-lg text-destructive">
              Critical and open ({critical.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Rows
              reports={critical}
              role={role}
              onOpen={(id) => navigate({ id })}
            />
          </CardContent>
        </Card>
      )}

      <Card className="border-border">
        <CardHeader className="space-y-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            Reports
            <span className="text-sm font-normal text-muted-foreground">
              ({result.total} total)
            </span>
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search this page"
                placeholder="Search this page..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 sm:w-56"
              />
            </div>
            {filter("status", "All statuses", same(STATUSES))}
            {filter("severity", "All severities", same(SEVERITIES))}
            {filter("type", "All types", same(EMERGENCY_TYPES))}
            {role === "admin" &&
              filter("unassigned", "All centers", [
                { value: "true", label: "Unassigned" },
              ])}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Rows
            reports={rows}
            role={role}
            onOpen={(id) => navigate({ id })}
          />
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Page {result.page} of {pages}
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                aria-label="Previous page"
                disabled={result.page <= 1 || pending}
                onClick={() => navigate({ page: String(result.page - 1) })}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                aria-label="Next page"
                disabled={result.page >= pages || pending}
                onClick={() => navigate({ page: String(result.page + 1) })}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {openId && (
        <ReportDialog
          key={openId}
          id={openId}
          role={role}
          onClose={() => navigate({ id: null })}
        />
      )}
    </div>
  );
}

function Rows({
  reports,
  role,
  onOpen,
}: {
  reports: Report[];
  role: Role;
  onOpen: (id: string) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="pl-6">Type</TableHead>
          <TableHead>Severity</TableHead>
          <TableHead>Reporter</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Received</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {reports.length === 0 && (
          <TableRow>
            <TableCell
              colSpan={6}
              className="py-12 text-center text-muted-foreground"
            >
              No reports found
            </TableCell>
          </TableRow>
        )}
        {reports.map((report) => {
          const Icon = typeIcon(report.emergencyType);
          return (
            <TableRow
              key={report.id}
              className="cursor-pointer"
              onClick={() => onOpen(report.id)}
            >
              <TableCell className="pl-6">
                <button
                  type="button"
                  className="flex items-center gap-3 text-left font-medium"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {report.emergencyType}
                </button>
                {role === "admin" && !report.centerId && isOpen(report) && (
                  <span className="text-xs font-medium text-destructive">
                    Unassigned
                  </span>
                )}
              </TableCell>
              <TableCell>
                <SeverityBadge severity={report.severity} />
              </TableCell>
              <TableCell>{report.reporter?.fullName ?? "Unknown"}</TableCell>
              <TableCell className="max-w-52 truncate text-muted-foreground">
                {report.locationAddress || "—"}
              </TableCell>
              <TableCell>
                <StatusBadge status={report.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                <LocalTime value={report.createdAt} pattern="MMM d, HH:mm" />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
