"use client";

import { useState } from "react";
import type { EmergencyCenter } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EditProfileModal } from "./edit-profile-modal";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Clock,
  Edit,
  CheckCircle,
} from "lucide-react";

interface ProfileCardProps {
  center: EmergencyCenter | null;
  userEmail: string;
}

export function ProfileCard({ center, userEmail }: ProfileCardProps) {
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentCenter, setCurrentCenter] = useState(center);

  const initials = currentCenter?.name
    ? currentCenter.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "EC";

  const handleUpdate = (updatedCenter: EmergencyCenter) => {
    setCurrentCenter(updatedCenter);
  };

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Profile Card */}
        <Card className="lg:col-span-2 border-border">
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={currentCenter?.logo_uri || undefined} />
                <AvatarFallback className="text-xl bg-primary/10 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-xl">
                  {currentCenter?.name || "Emergency Center"}
                </CardTitle>
                <CardDescription className="mt-1">{userEmail}</CardDescription>
                <div className="flex items-center gap-2 mt-2">
                  {currentCenter?.is_active ? (
                    <Badge
                      variant="default"
                      className="bg-success text-success-foreground"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Inactive</Badge>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditModalOpen(true)}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  Email
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentCenter?.email || userEmail}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  Phone
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentCenter?.phoneNumber || "Not set"}
                </p>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  Address
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentCenter?.address
                    ? `${currentCenter.address}, ${currentCenter.city}, ${currentCenter.state} ${currentCenter.postal_code}`
                    : "Not set"}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  Country
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentCenter?.country || "Not set"}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  Timezone
                </div>
                <p className="text-sm text-muted-foreground">
                  {currentCenter?.timezone || "Not set"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Info Card */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Quick Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Center ID</p>
                <p className="text-xs text-muted-foreground font-mono">
                  {currentCenter?.id?.slice(0, 8) || "---"}
                </p>
              </div>
            </div>

            <div className="text-sm text-muted-foreground space-y-2">
              <p>
                <span className="font-medium text-foreground">Created:</span>{" "}
                {currentCenter?.createdAt
                  ? new Date(currentCenter.createdAt).toLocaleDateString()
                  : "---"}
              </p>
              <p>
                <span className="font-medium text-foreground">
                  Last Updated:
                </span>{" "}
                {currentCenter?.createdAt
                  ? new Date(currentCenter.createdAt).toLocaleDateString()
                  : "---"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <EditProfileModal
        center={currentCenter}
        userEmail={userEmail}
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onUpdate={handleUpdate}
      />
    </>
  );
}
