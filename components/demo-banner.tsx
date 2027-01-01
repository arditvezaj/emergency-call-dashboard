import { isDemo } from "@/lib/demo";

/** Nobody may mistake the demo for a real emergency service. */
export function DemoBanner() {
  if (!isDemo) return null;
  return (
    <p className="bg-foreground px-4 py-2 text-center text-sm text-background">
      Demo with invented data. No real emergency service reads this. In an
      emergency, call 112.
    </p>
  );
}
