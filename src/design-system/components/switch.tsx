"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

type SwitchProps = Omit<ComponentProps<typeof SwitchPrimitive.Root>, "children"> & {
  /** What the switch turns on, for screen readers: "Buquê Primavera à venda". */
  label: string;
};

/** Turns one thing on or off right where it is listed, without opening a form. */
export function Switch({ label, className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      aria-label={label}
      className={cn(
        "inline-flex h-6 w-10 shrink-0 items-center rounded-full border border-border-strong bg-surface-sunken p-0.5 focus-ring transition-colors duration-fast",
        "data-[state=checked]:border-brand data-[state=checked]:bg-brand",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-full bg-text-muted transition-transform duration-fast data-[state=checked]:translate-x-4 data-[state=checked]:bg-on-brand" />
    </SwitchPrimitive.Root>
  );
}
