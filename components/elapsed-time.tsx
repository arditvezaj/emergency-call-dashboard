"use client";

import { useSyncExternalStore } from "react";
import { formatElapsed } from "@/lib/report-utils";

const STEP = 15_000;

function everyStep(update: () => void) {
  const timer = setInterval(update, STEP);
  return () => clearInterval(timer);
}

/** Time since `since`, counting on while the page is open. */
export function ElapsedTime({ since }: { since: string }) {
  const now = useSyncExternalStore(
    everyStep,
    () => Math.floor(Date.now() / STEP) * STEP,
    () => null,
  );
  return (
    <time dateTime={since}>
      {now === null ? "…" : formatElapsed(now - Date.parse(since))}
    </time>
  );
}
