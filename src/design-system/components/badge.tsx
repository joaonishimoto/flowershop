import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-(--c-badge-radius) px-2.5 py-0.5 text-caption font-semibold whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "bg-surface-sunken text-text-muted",
        brand: "bg-brand-subtle text-brand-text",
        accent: "bg-accent-solid text-on-accent-solid",
        /** Soft accent, for a warm mark that should not shout: "Cliente da casa". */
        accentSoft: "bg-accent-subtle text-accent-text",
        success: "bg-success-subtle text-success",
        warning: "bg-warning-subtle text-warning",
        danger: "bg-danger-subtle text-danger",
        info: "bg-info-subtle text-info",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

/** A small number beside a label, such as new orders in the menu. */
export function CountBadge({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-pill bg-accent-solid px-1.5 text-caption font-semibold text-on-accent-solid tabular-nums">
      {value}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
