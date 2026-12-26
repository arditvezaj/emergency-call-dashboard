"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  deleteOwnAccountAction,
  updateCenterProfileAction,
} from "@/app/actions/auth";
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
import { ChangePasswordForm } from "@/components/change-password-form";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

interface CenterProfileFormProps {
  initialProfile: AuthUser;
}

export function CenterProfileForm({ initialProfile }: CenterProfileFormProps) {
  const { updateUser } = useAuth();
  const source = initialProfile;

  const [form, setForm] = useState({
    centerName: source.centerName ?? "",
    locationAddress: source.locationAddress ?? "",
    latitude: source.latitude?.toString() ?? "",
    longitude: source.longitude?.toString() ?? "",
    phoneNumber: source.phoneNumber ?? "",
    emergencyPhoneNumber: source.emergencyPhoneNumber ?? "",
    operatingHours: source.operatingHours ?? "",
    coverageArea: source.coverageArea ?? "",
    description: source.description ?? "",
    logoUri: source.logoUri ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const text = (value: string) => value.trim() || null;
    const result = await updateCenterProfileAction({
      centerName: form.centerName.trim(),
      locationAddress: form.locationAddress.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      phoneNumber: text(form.phoneNumber),
      emergencyPhoneNumber: text(form.emergencyPhoneNumber),
      operatingHours: text(form.operatingHours),
      coverageArea: text(form.coverageArea),
      description: text(form.description),
      logoUri: text(form.logoUri),
    });

    if (result.success) {
      updateUser(result.data);
      toast.success("Profile updated");
    } else {
      toast.error(result.error);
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
              required
              value={form.centerName}
              onChange={(e) => set("centerName")(e.target.value)}
              placeholder="City Fire Station"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="locationAddress">Address</Label>
            <Input
              id="locationAddress"
              required
              value={form.locationAddress}
              onChange={(e) => set("locationAddress")(e.target.value)}
              placeholder="123 Main St, City, State"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude</Label>
            <Input
              id="latitude"
              required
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
              required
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

          <p className="text-sm text-muted-foreground sm:col-span-2">
            {source.isActive
              ? "Your center is active and receives reports."
              : "Your center is inactive and receives no new reports. An administrator can activate it."}
          </p>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Save changes
        </Button>
      </div>
      </form>

      <ChangePasswordForm />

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
