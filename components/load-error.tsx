"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown instead of empty numbers: "0 reports" during an outage is dangerous. */
export function LoadError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <div
      role="alert"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center"
    >
      <TriangleAlert className="h-10 w-10 text-destructive" />
      <div>
        <h1 className="text-xl font-semibold">Could not load the data</h1>
        <p className="text-muted-foreground">
          The emergency service may be unavailable. Reports can still be coming
          in.
        </p>
      </div>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
