"use client";

import { useState } from "react";
import Link from "next/link";
import {
  deleteCenter,
  toggleCenterActive,
  updateCenter,
} from "@/app/actions/admin";
import type { AdminCenter } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CENTER_TYPES } from "@/lib/center-types";
import { toast } from "sonner";
import { format } from "date-fns";
import { Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";

interface CentersTableProps {
  centers: AdminCenter[];
  total: number;
}

export function CentersTable({
  centers: initialCenters,
  total,
}: CentersTableProps) {
  const [centers, setCenters] = useState(initialCenters);
  const [search, setSearch] = useState("");
  const [toggling, setToggling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = centers.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.centerName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.centerType.toLowerCase().includes(q)
    );
  });

  const handleToggle = async (centerId: string, currentActive: boolean) => {
    setToggling(centerId);
    const result = await toggleCenterActive(centerId, !currentActive);
    if (result.success) {
      setCenters((prev) =>
        prev.map((c) =>
          c.id === centerId ? { ...c, isActive: !currentActive } : c,
        ),
      );
      toast.success(currentActive ? "Center deactivated" : "Center activated");
    } else {
      toast.error(result.error ?? "Failed to update center");
    }
    setToggling(null);
  };

  const handleDelete = async (centerId: string) => {
    setDeleting(centerId);
    const result = await deleteCenter(centerId);
    if (result.success) {
      setCenters((prev) => prev.filter((c) => c.id !== centerId));
      toast.success("Center deleted");
    } else {
      toast.error(result.error ?? "Failed to delete center");
    }
    setDeleting(null);
  };

  const handleUpdate = (updatedCenter: AdminCenter) => {
    setCenters((prev) =>
      prev.map((center) =>
        center.id === updatedCenter.id ? updatedCenter : center,
      ),
    );
  };

  return (
    <Card className="border-border">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">
            Centers
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({total} total)
            </span>
          </CardTitle>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search centers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 w-full sm:w-56"
              />
            </div>
            <Button asChild>
              <Link href="/admin/centers/new">
                <Plus className="h-4 w-4 mr-2" />
                New Center
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-18">Logo</TableHead>
                <TableHead>Center</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-12 text-muted-foreground"
                  >
                    No centers found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((center) => (
                  <TableRow key={center.id}>
                    <TableCell>
                      <Avatar className="h-10 w-10 rounded-md">
                        <AvatarImage
                          src={center.logoUri ?? undefined}
                          alt={center.centerName}
                        />
                        <AvatarFallback className="rounded-md text-xs">
                          {center.centerName.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">
                          {center.centerName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {center.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {center.centerType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {center.phoneNumber ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(center.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={center.isActive}
                        onCheckedChange={() =>
                          handleToggle(center.id, center.isActive)
                        }
                        disabled={toggling === center.id}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <EditCenterDialog
                          center={center}
                          onUpdated={handleUpdate}
                        />
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              disabled={deleting === center.id}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete center?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete{" "}
                                <strong>{center.centerName}</strong>. This
                                cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="bg-destructive hover:bg-destructive/90"
                                onClick={() => handleDelete(center.id)}
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

function EditCenterDialog({
  center,
  onUpdated,
}: {
  center: AdminCenter;
  onUpdated: (center: AdminCenter) => void;
}) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    email: center.email,
    centerName: center.centerName,
    centerType: center.centerType || "police",
    locationAddress: center.locationAddress ?? "",
    latitude: center.latitude?.toString() ?? "",
    longitude: center.longitude?.toString() ?? "",
    phoneNumber: center.phoneNumber ?? "",
    emergencyPhoneNumber: center.emergencyPhoneNumber ?? "",
    logoUri: center.logoUri ?? "",
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      email: form.email.trim(),
      centerName: form.centerName.trim(),
      centerType: form.centerType,
      locationAddress: form.locationAddress.trim() || null,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
      phoneNumber: form.phoneNumber.trim() || null,
      emergencyPhoneNumber: form.emergencyPhoneNumber.trim() || null,
      logoUri: form.logoUri.trim() || null,
    };

    const result = await updateCenter(center.id, payload);

    if (!result.success) {
      toast.error(result.error ?? "Failed to update center");
      setSaving(false);
      return;
    }

    onUpdated({
      ...center,
      ...payload,
      ...result.data,
    });
    toast.success("Center updated");
    setSaving(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit center</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={`centerEmail-${center.id}`}>Email</Label>
              <Input
                id={`centerEmail-${center.id}`}
                type="email"
                required
                value={form.email}
                onChange={(e) => set("email")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerName-${center.id}`}>Center Name</Label>
              <Input
                id={`centerName-${center.id}`}
                required
                value={form.centerName}
                onChange={(e) => set("centerName")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerType-${center.id}`}>Center Type</Label>
              <Select value={form.centerType} onValueChange={set("centerType")}>
                <SelectTrigger id={`centerType-${center.id}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CENTER_TYPES.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerPhone-${center.id}`}>Phone Number</Label>
              <Input
                id={`centerPhone-${center.id}`}
                value={form.phoneNumber}
                onChange={(e) => set("phoneNumber")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerEmergencyPhone-${center.id}`}>
                Emergency Phone
              </Label>
              <Input
                id={`centerEmergencyPhone-${center.id}`}
                type="tel"
                value={form.emergencyPhoneNumber}
                onChange={(e) => set("emergencyPhoneNumber")(e.target.value)}
                placeholder="The app calls this number first"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField
                id={`centerLogo-${center.id}`}
                label="Logo"
                value={form.logoUri}
                onChange={set("logoUri")}
                fallback={form.centerName.slice(0, 2).toUpperCase()}
                placeholder="https://example.com/logo.png"
                previewClassName="h-16 w-16 rounded-md"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor={`centerAddress-${center.id}`}>Address</Label>
              <Input
                id={`centerAddress-${center.id}`}
                value={form.locationAddress}
                onChange={(e) => set("locationAddress")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerLatitude-${center.id}`}>Latitude</Label>
              <Input
                id={`centerLatitude-${center.id}`}
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) => set("latitude")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`centerLongitude-${center.id}`}>Longitude</Label>
              <Input
                id={`centerLongitude-${center.id}`}
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) => set("longitude")(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
