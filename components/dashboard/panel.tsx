import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A titled part of the dashboard. */
export function Panel({
  title,
  aside,
  className,
  children,
}: {
  title: string;
  /** Beside the title: a short note or a link. */
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card p-5",
        className,
      )}
    >
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-semibold">{title}</h2>
        <div className="shrink-0 text-sm text-muted-foreground">{aside}</div>
      </div>
      {children}
    </section>
  );
}

export const panelLink =
  "rounded-sm font-medium text-primary underline-offset-4 hover:underline";
