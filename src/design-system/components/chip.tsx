import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type ChipProps = Omit<ComponentProps<"button">, "aria-pressed"> & {
  pressed: boolean;
  /** The accent chip stands out from the filters beside it, for a different kind of action. */
  tone?: "neutral" | "accent";
};

/** A pill that turns a filter on and off. Lists of chips scroll sideways on small screens. */
export function Chip({
  pressed,
  tone = "neutral",
  className,
  type = "button",
  ...props
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-(--c-chip-height) shrink-0 items-center gap-1.5 rounded-full border px-4 text-body-sm font-medium whitespace-nowrap focus-ring transition-colors duration-base",
        tone === "accent"
          ? "border-accent-solid bg-accent-solid font-semibold text-on-accent-solid hover:opacity-90"
          : "border-border bg-surface text-text hover:border-border-strong aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand",
        className,
      )}
      {...props}
    />
  );
}
