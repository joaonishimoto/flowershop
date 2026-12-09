"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import { useId, type ComponentProps, type ReactNode } from "react";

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
        "inline-flex h-6 w-10 shrink-0 items-center rounded-pill border border-border-strong bg-surface-sunken p-0.5 focus-ring transition-colors duration-fast",
        "data-[state=checked]:border-brand data-[state=checked]:bg-brand",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="size-4 rounded-pill bg-text-muted transition-transform duration-fast data-[state=checked]:translate-x-4 data-[state=checked]:bg-on-brand" />
    </SwitchPrimitive.Root>
  );
}

type SwitchFieldProps = Omit<SwitchProps, "label"> & {
  label: string;
  /** One line on what changes when it is on. */
  description?: string;
  icon?: ReactNode;
};

/** A setting on one row: icon, name, a line under it and the switch on the right. */
export function SwitchField({ label, description, icon, className, ...props }: SwitchFieldProps) {
  const id = useId();
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5",
        className,
      )}
    >
      {icon ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand-text [&_svg]:size-4.5">
          {icon}
        </span>
      ) : null}
      <label htmlFor={id} className="flex min-w-0 flex-1 cursor-pointer flex-col">
        <span className="text-body-sm font-semibold">{label}</span>
        {description ? <span className="text-caption text-text-muted">{description}</span> : null}
      </label>
      <Switch id={id} label={label} {...props} />
    </div>
  );
}
