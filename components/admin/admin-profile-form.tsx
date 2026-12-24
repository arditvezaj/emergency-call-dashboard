"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { updateAdminProfileAction } from "@/app/actions/auth";
import type { AuthUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChangePasswordForm } from "@/components/change-password-form";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface AdminProfileFormProps {
  initialProfile: AuthUser;
}

function initialsFor(user: Pick<AuthUser, "email" | "fullName">) {
  return user.fullName
    ? user.fullName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email.slice(0, 2).toUpperCase();
}

export function AdminProfileForm({ initialProfile }: AdminProfileFormProps) {
  const { user, updateUser } = useAuth();
  const source = user ?? initialProfile;
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    email: source.email,
    fullName: source.fullName ?? "",
    phoneNumber: source.phoneNumber ?? "",
    photoUri: source.photoUri ?? "",
  });
  const setProfile = (key: keyof typeof profileForm) => (value: string) =>
    setProfileForm((prev) => ({ ...prev, [key]: value }));

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);

    const payload = {
      email: profileForm.email.trim(),
      fullName: profileForm.fullName.trim() || null,
      phoneNumber: profileForm.phoneNumber.trim() || null,
      photoUri: profileForm.photoUri.trim() || null,
    };
    
    const result = await updateAdminProfileAction(payload);

    if (!result.success) {
      toast.error(result.error ?? "Failed to update profile");
      setSavingProfile(false);
      return;
    }

    updateUser(result.data);
    toast.success("Profile updated");
    setSavingProfile(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleProfileSubmit}>
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-base">Admin Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                required
                value={profileForm.email}
                onChange={(e) => setProfile("email")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-fullName">Full Name</Label>
              <Input
                id="admin-fullName"
                value={profileForm.fullName}
                onChange={(e) => setProfile("fullName")(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-phoneNumber">Phone Number</Label>
              <Input
                id="admin-phoneNumber"
                value={profileForm.phoneNumber}
                onChange={(e) => setProfile("phoneNumber")(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField
                id="admin-photoUri"
                label="Profile Photo"
                value={profileForm.photoUri}
                onChange={setProfile("photoUri")}
                fallback={initialsFor(source)}
                placeholder="https://example.com/avatar.png"
              />
            </div>
            <div className="flex justify-end sm:col-span-2">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <ChangePasswordForm />
    </div>
  );
}
