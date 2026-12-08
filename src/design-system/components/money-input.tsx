import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

import { controlClassName } from "./input";

type MoneyInputProps = Omit<ComponentProps<"input">, "inputMode" | "size">;

/**
 * Amount in reais typed big, with the R$ in front, for a modal whose main
 * question is "how much". Usage: <MoneyInput placeholder="0,00" />.
 */
export function MoneyInput({ className, ...props }: MoneyInputProps) {
  return (
    <div className="relative">
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-heading text-subheading font-semibold text-text-muted"
      >
        R$
      </span>
      <input
        inputMode="decimal"
        autoComplete="off"
        className={cn(
          controlClassName,
          "h-(--c-money-input-height) pl-14 font-heading text-callout font-bold tabular-nums",
          className,
        )}
        {...props}
      />
    </div>
  );
}
