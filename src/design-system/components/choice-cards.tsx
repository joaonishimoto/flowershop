"use client";

import { RadioGroup } from "radix-ui";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type ChoiceOption<Value extends string> = {
  value: Value;
  label: ReactNode;
  /** A short line under the name: "Sem taxa", "3 de 5 pedidos". */
  description?: ReactNode;
  icon?: ReactNode;
  /** Draws the option in the warning colour, such as a full time window. It can still be picked. */
  warn?: boolean;
};

type ChoiceCardsProps<Value extends string> = {
  /** What is being chosen, for screen readers. */
  label: string;
  value: Value;
  onChange: (value: Value) => void;
  options: readonly ChoiceOption<Value>[];
  /** Cards share the width in a grid; pills wrap on as many lines as needed. */
  layout?: "cards" | "pills";
  className?: string;
};

/**
 * A choice among a few options that need more than one word each: an icon, a
 * name and a line under it. Pills suit short repeated options, such as times.
 */
export function ChoiceCards<Value extends string>({
  label,
  value,
  onChange,
  options,
  layout = "cards",
  className,
}: ChoiceCardsProps<Value>) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as Value)}
      className={cn(
        layout === "cards" ? "grid auto-cols-fr grid-flow-col gap-2" : "flex flex-wrap gap-2",
        className,
      )}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "group flex items-center gap-3 border border-border-strong bg-surface text-left focus-ring transition-colors duration-fast hover:border-brand",
            "data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle data-[state=checked]:shadow-sm",
            layout === "cards"
              ? "min-h-(--c-choice-card-min-height) rounded-md px-3 py-2.5"
              : "h-(--c-chip-height) rounded-pill px-3.5",
            option.warn && "border-warning",
          )}
        >
          {option.icon ? (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-text-muted transition-colors duration-fast group-data-[state=checked]:bg-brand group-data-[state=checked]:text-on-brand [&_svg]:size-4.5">
              {option.icon}
            </span>
          ) : null}
          <span
            className={cn(
              "flex min-w-0",
              layout === "cards" ? "flex-col" : "items-baseline gap-1.5",
            )}
          >
            <span className="truncate text-body-sm font-semibold group-data-[state=checked]:text-brand-text">
              {option.label}
            </span>
            {option.description ? (
              <span
                className={cn(
                  "truncate text-caption tabular-nums",
                  option.warn ? "font-semibold text-warning" : "text-text-muted",
                )}
              >
                {option.description}
              </span>
            ) : null}
          </span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
