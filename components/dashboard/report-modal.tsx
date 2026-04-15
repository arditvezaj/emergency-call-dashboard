"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Report, Reporter, ReportStatus } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { format } from "date-fns"
import {
  MapPin,
  Calendar,
  User,
  Phone,
  Mail,
  Flame,
  Heart,
  Shield,
  Car,
  Cloud,
  HelpCircle,
  Loader2,
  ExternalLink,
} from "lucide-react"

interface ReportModalProps {
  report: (Report & { reporter?: Reporter }) | null
  open: boolean
  onClose: () => void
  onUpdate: (report: Report) => void
}

const typeIcons: Record<string, React.ElementType> = {
  fire: Flame,
  medical: Heart,
  crime: Shield,
  accident: Car,
  natural_disaster: Cloud,
  other: HelpCircle,
}

const typeLabels: Record<string, string> = {
  fire: "Fire Emergency",
  medical: "Medical Emergency",
  crime: "Crime Report",
  accident: "Accident",
  natural_disaster: "Natural Disaster",
  other: "Other Emergency",
}

const priorityColors: Record<string, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-chart-2 text-white",
  medium: "bg-warning text-warning-foreground",
  low: "bg-muted text-muted-foreground",
}

export function ReportModal({ report, open, onClose, onUpdate }: ReportModalProps) {
  const [status, setStatus] = useState<ReportStatus>(report?.status || "pending")
  const [notes, setNotes] = useState("")
  const [updating, setUpdating] = useState(false)
  const supabase = createClient()

  if (!report) return null

  const Icon = typeIcons[report.type] || HelpCircle
  const initials = report.reporter?.full_name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?"

  const handleUpdateStatus = async () => {
    setUpdating(true)
    
    const updateData: Partial<Report> = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (status === "resolved") {
      updateData.resolved_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from("reports")
      .update(updateData)
      .eq("id", report.id)

    if (error) {
      toast.error("Failed to update report")
      setUpdating(false)
      return
    }

    onUpdate({ ...report, ...updateData })
    toast.success("Report status updated")
    setUpdating(false)
  }

  const openInMaps = () => {
    if (report.latitude && report.longitude) {
      window.open(
        `https://www.google.com/maps?q=${report.latitude},${report.longitude}`,
        "_blank"
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start gap-4">
            <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${priorityColors[report.priority]}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl">{report.title}</DialogTitle>
              <DialogDescription className="flex items-center gap-2 mt-1">
                <span>{typeLabels[report.type]}</span>
                <span className="text-muted-foreground">•</span>
                <Badge variant={report.priority === "critical" || report.priority === "high" ? "destructive" : "secondary"}>
                  {report.priority} priority
                </Badge>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Description */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">Description</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {report.description}
            </p>
          </div>

          {/* Images */}
          {report.image_urls && report.image_urls.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-foreground mb-2">Attached Images</h4>
              <div className="grid grid-cols-3 gap-2">
                {report.image_urls.map((url, index) => (
                  <a
                    key={index}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aspect-square rounded-lg overflow-hidden bg-muted"
                  >
                    <img
                      src={url}
                      alt={`Report image ${index + 1}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </a>
                ))}
              </div>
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
                {report.location_address || "Not specified"}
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
                {format(new Date(report.created_at), "MMMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          </div>

          <Separator />

          {/* Reporter Info */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-3">Reporter Information</h4>
            <div className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
              <Avatar className="w-12 h-12">
                <AvatarImage src={report.reporter?.avatar_url || undefined} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{report.reporter?.full_name || "Unknown"}</span>
                </div>
                {report.reporter?.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`mailto:${report.reporter.email}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {report.reporter.email}
                    </a>
                  </div>
                )}
                {report.reporter?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <a
                      href={`tel:${report.reporter.phone}`}
                      className="text-sm text-primary hover:underline"
                    >
                      {report.reporter.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Update Status */}
          <div className="space-y-4">
            <h4 className="text-sm font-medium text-foreground">Update Status</h4>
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
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add notes about this report..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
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
          <Button onClick={handleUpdateStatus} disabled={updating || status === report.status}>
            {updating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Update Status
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
