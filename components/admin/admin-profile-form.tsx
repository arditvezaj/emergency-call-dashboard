"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  changePasswordAction,
  deleteOwnAccountAction,
  updateAdminProfileAction,
} from "@/app/actions/auth";
import type { AuthUser } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ImageUploadField } from "@/components/ui/image-upload-field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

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
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [profileForm, setProfileForm] = useState({
    email: source.email,
    fullName: source.fullName ?? "",
    phoneNumber: source.phoneNumber ?? "",
    photoUri: source.photoUri ?? "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const setProfile = (key: keyof typeof profileForm) => (value: string) =>
    setProfileForm((prev) => ({ ...prev, [key]: value }));

  const setPassword = (key: keyof typeof passwordForm) => (value: string) =>
    setPasswordForm((prev) => ({ ...prev, [key]: value }));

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

    updateUser({ ...payload, ...(result.user ?? {}) });
    toast.success("Profile updated");
    setSavingProfile(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.currentPassword === passwordForm.newPassword) {
      toast.error("New password must be different from current password");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setSavingPassword(true);
    const result = await changePasswordAction({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });

    if (!result.success) {
      toast.error(result.error ?? "Failed to change password");
      setSavingPassword(false);
      return;
    }

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    toast.success("Password changed");
    setSavingPassword(false);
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

      <div className="space-y-6">
        <form onSubmit={handlePasswordSubmit}>
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-base">Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPassword("currentPassword")(e.target.value)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  required
                  minLength={8}
                  value={passwordForm.newPassword}
                  onChange={(e) => setPassword("newPassword")(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPassword("confirmPassword")(e.target.value)
                  }
                />
              </div>
              <Button type="submit" className="w-full" disabled={savingPassword}>
                {savingPassword && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Change password
              </Button>
            </CardContent>
          </Card>
        </form>

        {/* <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Delete Account
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete my account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes your account and signs you out.
                    This cannot be undone.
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
        </Card> */}
      </div>
    </div>
  );
}
