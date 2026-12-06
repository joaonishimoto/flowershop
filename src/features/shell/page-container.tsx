import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** Centres the page content and applies the standard side gutters. */
export function PageContainer({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-content px-4 py-8 sm:px-6 lg:px-8 lg:py-12", className)}
      {...props}
    />
  );
}
