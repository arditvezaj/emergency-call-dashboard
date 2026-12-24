"use client";

import { VolumeX, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLive } from "./live-provider";

export function SoundButton() {
  const { soundReady, enableSound } = useLive();
  if (soundReady) return null;
  return (
    <Button variant="outline" size="sm" onClick={enableSound}>
      <VolumeX className="mr-2 h-4 w-4 text-destructive" />
      Enable sound
    </Button>
  );
}

export function ConnectionBanner() {
  const { connected } = useLive();
  if (connected) return null;
  return (
    <div
      role="alert"
      className="sticky top-16 z-20 flex items-center gap-2 bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground lg:px-6"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      Live updates lost. New emergencies will not ring until the connection is
      back. Reconnecting…
    </div>
  );
}
