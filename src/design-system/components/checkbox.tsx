"use client";

import { Check } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/lib/cn";

type CheckboxProps = ComponentProps<typeof CheckboxPrimitive.Root> & {
  label: ReactNode;
  description?: string;
};

export function Checkbox({ label, description, className, id, ...props }: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;

  return (
    <div className="flex items-start gap-3">
      <CheckboxPrimitive.Root
        id={checkboxId}
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface",
          "focus-ring transition-colors duration-fast",
          "data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-on-brand",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
      >
        <CheckboxPrimitive.Indicator>
          <Check className="size-3.5" strokeWidth={3} aria-hidden />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <label htmlFor={checkboxId} className="flex flex-col text-body-sm">
        <span className="font-semibold">{label}</span>
        {description ? <span className="text-text-muted">{description}</span> : null}
      </label>
    </div>
  );
}
