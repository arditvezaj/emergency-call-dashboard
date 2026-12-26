"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCenter } from "@/app/actions/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CENTER_TYPES } from "@/lib/center-types";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function CreateCenterForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    centerName: "",
    centerType: "police",
    locationAddress: "",
    latitude: "",
    longitude: "",
    phoneNumber: "",
    emergencyPhoneNumber: "",
    logoUri: "",
  });

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload: Record<string, unknown> = {
      ...form,
      latitude: form.latitude ? parseFloat(form.latitude) : undefined,
      longitude: form.longitude ? parseFloat(form.longitude) : undefined,
    };
    if (!form.latitude) delete payload.latitude;
    if (!form.longitude) delete payload.longitude;
    if (!form.logoUri) delete payload.logoUri;
    if (!form.emergencyPhoneNumber) delete payload.emergencyPhoneNumber;

    const result = await createCenter(payload);

    if (!result.success) {
      toast.error(result.error ?? "Failed to create center");
      setSaving(false);
      return;
    }

    toast.success("Center created successfully");
    router.push("/admin/centers");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Account Credentials</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => set("email")(e.target.value)}
              placeholder="center@emergency.gov"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password *</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => set("password")(e.target.value)}
              placeholder="Minimum 8 characters"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-base">Center Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="centerName">Center Name *</Label>
            <Input
              id="centerName"
              required
              value={form.centerName}
              onChange={(e) => set("centerName")(e.target.value)}
              placeholder="City Fire Station"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="centerType">Center Type *</Label>
            <Select
              value={form.centerType}
              onValueChange={set("centerType")}
            >
              <SelectTrigger id="centerType">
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

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="locationAddress">Address *</Label>
            <Input
              id="locationAddress"
              required
              value={form.locationAddress}
              onChange={(e) => set("locationAddress")(e.target.value)}
              placeholder="123 Main St, City, State"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="latitude">Latitude *</Label>
            <Input
              id="latitude"
              type="number"
              step="any"
              required
              value={form.latitude}
              onChange={(e) => set("latitude")(e.target.value)}
              placeholder="40.7128"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="longitude">Longitude *</Label>
            <Input
              id="longitude"
              type="number"
              step="any"
              required
              value={form.longitude}
              onChange={(e) => set("longitude")(e.target.value)}
              placeholder="-74.0060"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number *</Label>
            <Input
              id="phoneNumber"
              required
              value={form.phoneNumber}
              onChange={(e) => set("phoneNumber")(e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergencyPhoneNumber">Emergency Phone</Label>
            <Input
              id="emergencyPhoneNumber"
              type="tel"
              value={form.emergencyPhoneNumber}
              onChange={(e) => set("emergencyPhoneNumber")(e.target.value)}
              placeholder="The app calls this number first"
            />
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              id="logoUri"
              label="Logo"
              value={form.logoUri}
              onChange={set("logoUri")}
              fallback={(form.centerName || "EC").slice(0, 2).toUpperCase()}
              placeholder="https://example.com/logo.png"
              previewClassName="h-16 w-16 rounded-md"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/centers")}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Create Center
        </Button>
      </div>
    </form>
  );
}
