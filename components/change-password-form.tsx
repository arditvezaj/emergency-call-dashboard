"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { changePasswordAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };
const FIELDS = [
  { key: "currentPassword", label: "Current password", auto: "current-password" },
  { key: "newPassword", label: "New password", auto: "new-password" },
  { key: "confirmPassword", label: "Confirm new password", auto: "new-password" },
] as const;

export function ChangePasswordForm() {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error("The new passwords do not match");
      return;
    }
    if (form.newPassword === form.currentPassword) {
      toast.error("Choose a password different from the current one");
      return;
    }

    setSaving(true);
    const result = await changePasswordAction({
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    });
    setSaving(false);

    if (result.success) {
      setForm(EMPTY);
      toast.success("Password changed. Other devices must sign in again.");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <Card className="self-start border-border">
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          {FIELDS.map(({ key, label, auto }) => (
            <div key={key} className="space-y-2">
              <Label htmlFor={key}>{label}</Label>
              <Input
                id={key}
                type="password"
                required
                minLength={key === "currentPassword" ? undefined : 8}
                autoComplete={auto}
                value={form[key]}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </div>
          ))}
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Change password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
