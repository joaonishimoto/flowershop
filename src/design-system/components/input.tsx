import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/** Shared look of every text control. */
export const controlClassName = cn(
  "w-full rounded-md border border-border-strong bg-surface px-3 text-body text-text",
  "focus-ring transition-colors duration-fast placeholder:text-text-muted",
  "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger",
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input className={cn(controlClassName, "h-(--c-control-height-md)", className)} {...props} />
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(controlClassName, "min-h-(--c-textarea-min-height) py-2", className)}
      {...props}
    />
  );
}
