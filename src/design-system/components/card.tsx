import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-(--c-card-radius) border border-border bg-surface p-(--c-card-padding)",
        className,
      )}
      {...props}
    />
  );
}
