import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** Placeholder shown while content loads. Size it with width and height classes. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-surface-sunken", className)}
      {...props}
    />
  );
}
