"use client";

import { useSyncExternalStore } from "react";
import { format, formatDistanceToNow } from "date-fns";

const noSubscription = () => () => {};

/**
 * A date in the viewer's time zone. Rendered in the browser only, because the
 * server may be in another zone and would show the wrong time.
 */
export function LocalTime({
  value,
  pattern = "MMM d, yyyy HH:mm",
}: {
  value: string;
  /** A date-fns pattern, or "relative" for "5 minutes ago". */
  pattern?: string;
}) {
  const inBrowser = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  if (!inBrowser) return <time dateTime={value}>…</time>;

  const date = new Date(value);
  return (
    <time dateTime={value} title={format(date, "PPpp")}>
      {pattern === "relative"
        ? formatDistanceToNow(date, { addSuffix: true })
        : format(date, pattern)}
    </time>
  );
}
