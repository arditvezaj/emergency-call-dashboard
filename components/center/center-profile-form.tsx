"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { deleteOwnAccountAction } from "@/app/actions/auth";
import { updateCenterProfile } from "@/app/actions/center";
import type { AuthUser } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

interface CenterProfileFormProps {
  initialProfile: AuthUser | null;
}

const CENTER_TYPES = [
  "police",
  "fire",
  "medical",
  "ambulance",
  "rescue",
  "other",
] as const;

export function CenterProfileForm({ initialProfile }: CenterProfileFormProps) {
  const { user, updateUser } = useAuth();
  const source = initialProfile ?? user;

  const [form, setForm] = useState({
    centerName: source?.centerName ?? "",
    centerType: source?.centerType ?? "other",
    locationAddress: source?.locationAddress ?? "",
    latitude: source?.latitude?.toString() ?? "",
    longitude: source?.longitude?.toString() ?? "",
    phoneNumber: source?.phoneNumber ?? "",
    emergencyPhoneNumber: source?.emergencyPhoneNumber ?? "",
    operatingHours: source?.operatingHours ?? "",
    coverageArea: source?.coverageArea ?? "",
    description: source?.description ?? "",
    logoUri: source?.logoUri ?? "",
    isActive: source?.isActive ?? true,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const set = (key: keyof typeof form) => (value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload: Record<string, unknown> = {
      ...form,
      latitude: form.latitude ? parseFloat(form.latitude) : undefined,
      longitude: form.longitude ? parseFloat(form.longitude) : undefined,
    };
    // Remove empty strings
    Object.keys(payload).forEach((k) => {
      if (payload[k] === "") delete payload[k];
    });

    const result = await updateCenterProfile(payload);

    if (!result.success) {
      toast.error(result.error ?? "Failed to update profile");
    } else {
      toast.success("Profile updated");
      updateUser({
        centerName: form.centerName || undefined,
        centerType: form.centerType || undefined,
        locationAddress: form.locationAddress || undefined,
        logoUri: form.logoUri || undefined,
        isActive: form.isActive,
      });
    }

    setSaving(false);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    const result = await deleteOwnAccountAction();

    if (!result.success) {
      toast.error(result.error ?? "Failed to delete account");
      setDeleting(false);
      return;
    }

    window.location.href = "/login";
  };

  const logoFallback = form.centerName
    ? form.centerName.slice(0, 2).toUpperCase()
    : "EC";

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Center Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="centerName">Center Name</Label>
            <Input
              id="centerName"
              value={form.centerName}
              onChange={(e) => set("centerName")(e.target.value)}
              placeholder="City Fire Station"
            />
          </div>

          {/* <div className="space-y-2">
            <Label htmlFor="centerType">Center Type</Label>
            <Select
              value={form.centerType}
              onValueChange={set("centerType")}
            >
              <SelectTrigger id="centerType">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CENTER_TYPES.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div> */}

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="locationAddress">Address</Label>
            <Input
              id="locationAddress"
              value={form.locationAddress}
              onChange={(e) => set("locationAddress")(e.target.value)}
              placeholder="123 Main St, City, State"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              value={form.latitude}
              onChange={(e) => set("latitude")(e.target.value)}
              placeholder="40.7128"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              value={form.longitude}
              onChange={(e) => set("longitude")(e.target.value)}
              placeholder="-74.0060"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Contact & Operations</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              value={form.phoneNumber}
              onChange={(e) => set("phoneNumber")(e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyPhoneNumber">Emergency Phone</Label>
            <Input
              id="emergencyPhoneNumber"
              value={form.emergencyPhoneNumber}
              onChange={(e) => set("emergencyPhoneNumber")(e.target.value)}
              placeholder="+1 (555) 911-0000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="operatingHours">Operating Hours</Label>
            <Input
              id="operatingHours"
              value={form.operatingHours}
              onChange={(e) => set("operatingHours")(e.target.value)}
              placeholder="24/7 or Mon-Fri 8am-6pm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="coverageArea">Coverage Area</Label>
            <Input
              id="coverageArea"
              value={form.coverageArea}
              onChange={(e) => set("coverageArea")(e.target.value)}
              placeholder="Downtown district"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={form.description}
              onChange={(e) => set("description")(e.target.value)}
              placeholder="Brief description of this center..."
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="sm:col-span-2">
            <ImageUploadField
              id="logoUri"
              label="Logo"
              value={form.logoUri}
              onChange={set("logoUri")}
              fallback={logoFallback}
              placeholder="https://example.com/logo.png"
              previewClassName="h-16 w-16 rounded-md"
            />
          </div>

          <div className="flex items-center gap-3">
            <Switch
              id="isActive"
              checked={form.isActive}
              onCheckedChange={(v) => set("isActive")(v)}
            />
            <Label htmlFor="isActive">Center is active</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save changes
        </Button>
      </div>
      </form>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">
            Delete Account
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete my account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes this center account and signs you
                  out. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                >
                  Delete account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
