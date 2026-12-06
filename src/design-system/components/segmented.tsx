"use client";

import { RadioGroup } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type SegmentedProps<Value extends string> = {
  /** What is being chosen, for screen readers. */
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly { value: Value; label: ReactNode }[];
  className?: string;
};

/** A choice among a few options that all fit on one line, such as delivery or pickup. */
export function Segmented<Value extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: SegmentedProps<Value>) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as Value)}
      className={cn(
        "grid auto-cols-fr grid-flow-col gap-0.5 rounded-md border border-border-strong bg-surface p-0.5",
        className,
      )}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="flex h-(--c-control-height-sm) items-center justify-center gap-1.5 rounded-sm px-3 text-body-sm font-semibold whitespace-nowrap text-text-muted focus-ring transition-colors duration-fast hover:text-text data-[state=checked]:bg-brand data-[state=checked]:text-on-brand [&_svg]:size-4"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
