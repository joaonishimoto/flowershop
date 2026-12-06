import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/**
 * Wraps the table so wide tables scroll sideways instead of breaking the page.
 * The wrapper takes keyboard focus, so the sideways scroll works without a mouse.
 */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div
      tabIndex={0}
      className="relative overflow-x-auto rounded-lg border border-border bg-surface focus-ring"
    >
      <table className={cn("w-full text-left text-body-sm", className)} {...props} />
    </div>
  );
}

export function TableHead(props: ComponentProps<"thead">) {
  return <thead className="border-b border-border text-text-muted" {...props} />;
}

export function TableBody(props: ComponentProps<"tbody">) {
  return <tbody className="divide-y divide-border" {...props} />;
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      className={cn("transition-colors duration-fast hover:bg-surface-sunken", className)}
      {...props}
    />
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn("px-4 py-2.5 font-semibold whitespace-nowrap", className)}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-2.5", className)} {...props} />;
}
