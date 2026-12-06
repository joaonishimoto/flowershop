"use client";

import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** What is being counted, for screen readers: "Buquê Primavera". */
  label: string;
};

const buttonClassName =
  "flex size-(--c-control-height-md) items-center justify-center text-text transition-colors duration-fast hover:bg-surface-sunken focus-ring disabled:opacity-40 disabled:hover:bg-transparent";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  label,
}: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={`Quantidade de ${label}`}
      className="inline-flex items-center overflow-hidden rounded-md border border-border-strong bg-surface"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Diminuir"
        className={buttonClassName}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Aumentar"
        className={buttonClassName}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
