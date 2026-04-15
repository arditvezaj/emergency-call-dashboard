"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import type { Report, Reporter } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ReportModal } from "./report-modal"
import { format } from "date-fns"
import { Search, Filter, Flame, Heart, Shield, Car, Cloud, HelpCircle } from "lucide-react"

interface ReportsTableProps {
  reports: (Report & { reporter?: Reporter })[]
  centerId: string
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Heart,
  crime: Shield,
  accident: Car,
  natural_disaster: Cloud,
  other: HelpCircle,
}

const priorityVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  critical: "destructive",
  high: "default",
  medium: "secondary",
  low: "outline",
}

const statusColors: Record<string, string> = {
  pending: "bg-warning/10 text-warning-foreground",
  in_progress: "bg-chart-3/10 text-chart-3",
  resolved: "bg-success/10 text-success",
  dismissed: "bg-muted text-muted-foreground",
}

export function ReportsTable({ reports: initialReports, centerId }: ReportsTableProps) {
  const [reports, setReports] = useState(initialReports)
  const [filteredReports, setFilteredReports] = useState(initialReports)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [selectedReport, setSelectedReport] = useState<(Report & { reporter?: Reporter }) | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()

  // Check for report ID in URL params
  useEffect(() => {
    const reportId = searchParams.get("id")
    if (reportId) {
      const report = reports.find((r) => r.id === reportId)
      if (report) {
        setSelectedReport(report)
        setModalOpen(true)
      }
    }
  }, [searchParams, reports])

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel("reports")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reports",
          filter: `center_id=eq.${centerId}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            // Fetch reporter data for new report
            const { data: reporter } = await supabase
              .from("reporters")
              .select("*")
              .eq("id", payload.new.reporter_id)
              .single()

            const newReport = { ...payload.new, reporter } as Report & { reporter?: Reporter }
            setReports((prev) => [newReport, ...prev])
          } else if (payload.eventType === "UPDATE") {
            setReports((prev) =>
              prev.map((r) =>
                r.id === payload.new.id ? { ...r, ...payload.new } : r
              )
            )
          } else if (payload.eventType === "DELETE") {
            setReports((prev) => prev.filter((r) => r.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [centerId, supabase])

  // Filter reports
  useEffect(() => {
    let filtered = reports

    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(searchLower) ||
          r.description.toLowerCase().includes(searchLower) ||
          r.reporter?.full_name?.toLowerCase().includes(searchLower)
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((r) => r.status === statusFilter)
    }

    if (typeFilter !== "all") {
      filtered = filtered.filter((r) => r.type === typeFilter)
    }

    setFilteredReports(filtered)
  }, [reports, search, statusFilter, typeFilter])

  const handleReportClick = (report: Report & { reporter?: Reporter }) => {
    setSelectedReport(report)
    setModalOpen(true)
    router.push(`/dashboard/reports?id=${report.id}`, { scroll: false })
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setSelectedReport(null)
    router.push("/dashboard/reports", { scroll: false })
  }

  const handleUpdateReport = (updatedReport: Report) => {
    setReports((prev) =>
      prev.map((r) => (r.id === updatedReport.id ? { ...r, ...updatedReport } : r))
    )
    if (selectedReport?.id === updatedReport.id) {
      setSelectedReport({ ...selectedReport, ...updatedReport })
    }
  }

  return (
    <>
      <Card className="border-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg">All Reports</CardTitle>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-36">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-36">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="fire">Fire</SelectItem>
                    <SelectItem value="medical">Medical</SelectItem>
                    <SelectItem value="crime">Crime</SelectItem>
                    <SelectItem value="accident">Accident</SelectItem>
                    <SelectItem value="natural_disaster">Natural Disaster</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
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
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Reporter</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      No reports found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReports.map((report) => {
                    const Icon = typeIcons[report.type] || HelpCircle
                    return (
                      <TableRow
                        key={report.id}
                        className="cursor-pointer"
                        onClick={() => handleReportClick(report)}
                      >
                        <TableCell>
                          <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center">
                            <Icon className="w-4 h-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <p className="font-medium truncate">{report.title}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {report.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{report.reporter?.full_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">
                            {report.reporter?.phone || report.reporter?.email}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge variant={priorityVariants[report.priority]}>
                            {report.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={`text-xs px-2.5 py-1 rounded-full ${statusColors[report.status]}`}>
                            {report.status.replace("_", " ")}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {format(new Date(report.created_at), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleReportClick(report)
                            }}
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <ReportModal
        report={selectedReport}
        open={modalOpen}
        onClose={handleCloseModal}
        onUpdate={handleUpdateReport}
      />
    </>
  )
}
