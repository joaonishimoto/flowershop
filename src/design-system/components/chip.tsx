import { Check, Plus } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type ChipProps = Omit<ComponentProps<"button">, "aria-pressed"> & {
  pressed: boolean;
  /** The accent chip stands out from the filters beside it, for a different kind of action. */
  tone?: "neutral" | "accent";
  /**
   * For a list where many chips can be on at once (the occasions of a product): a plus shows on
   * the chips that are off and a check on the ones that are on, in the same slot, so the chip
   * keeps its width when it turns on.
   */
  check?: boolean;
};

/** A pill that turns a filter on and off. Lists of chips scroll sideways on small screens. */
export function Chip({
  pressed,
  tone = "neutral",
  check = false,
  className,
  type = "button",
  children,
  ...props
}: ChipProps) {
  const Mark = pressed ? Check : Plus;
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        "inline-flex h-(--c-chip-height) shrink-0 cursor-pointer items-center gap-(--c-chip-gap) rounded-pill border px-(--c-chip-padding-x) text-body-sm font-medium whitespace-nowrap focus-ring transition-[background-color,border-color,color] duration-base select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-(--c-chip-icon) [&_svg]:shrink-0",
        tone === "accent"
          ? "border-accent-solid bg-accent-solid font-semibold text-on-accent-solid hover:opacity-90"
          : "border-(--c-chip-border) bg-transparent text-text hover:border-border-strong hover:bg-(--c-chip-hover) aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-on-brand aria-pressed:hover:border-brand-hover aria-pressed:hover:bg-brand-hover",
        check && "pl-(--c-chip-padding-check)",
        className,
      )}
      {...props}
    >
      {check ? (
        <Mark aria-hidden strokeWidth={2.5} className={cn(!pressed && "text-text-muted")} />
      ) : null}
      {children}
    </button>
  );
}
