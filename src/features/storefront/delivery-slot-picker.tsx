"use client";

import { RadioGroup } from "radix-ui";

import type { DeliveryDay, DeliverySlot } from "@/data/schemas/order";
import { cn } from "@/lib/cn";
import { formatDayNumber, formatLongDate, formatWeekday } from "@/lib/format";

export type DeliveryChoice = { date: string | null; slotId: string | null };

type DeliverySlotPickerProps = {
  days: readonly DeliveryDay[];
  slots: readonly DeliverySlot[];
  value: DeliveryChoice;
  onChange: (value: DeliveryChoice) => void;
};

const optionClassName = cn(
  "border border-border-strong bg-surface focus-ring transition-colors duration-fast",
  "hover:bg-surface-sunken data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle",
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-surface",
);

/** Delivery day and time window, the two choices every flower order needs. */
export function DeliverySlotPicker({ days, slots, value, onChange }: DeliverySlotPickerProps) {
  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 text-body-sm font-semibold">Dia da entrega</legend>
        <RadioGroup.Root
          aria-label="Dia da entrega"
          orientation="horizontal"
          value={value.date ?? ""}
          onValueChange={(date) => onChange({ ...value, date })}
          className="-mx-1 scrollbar-none flex gap-2 overflow-x-auto px-1 py-1"
        >
          {days.map((day) => (
            <RadioGroup.Item
              key={day.date}
              value={day.date}
              disabled={!day.available}
              aria-label={formatLongDate(day.date) + (day.available ? "" : ", indisponível")}
              className={cn(
                optionClassName,
                "flex w-(--c-day-chip-width) shrink-0 flex-col items-center rounded-md py-2",
              )}
            >
              <span className="text-caption text-text-muted uppercase">
                {formatWeekday(day.date)}
              </span>
              <span className="text-heading font-semibold">{formatDayNumber(day.date)}</span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </fieldset>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-2 text-body-sm font-semibold">Turno</legend>
        <RadioGroup.Root
          aria-label="Turno"
          value={value.slotId ?? ""}
          onValueChange={(slotId) => onChange({ ...value, slotId })}
          className="grid gap-2 sm:grid-cols-3"
        >
          {slots.map((slot) => (
            <RadioGroup.Item
              key={slot.id}
              value={slot.id}
              disabled={!slot.available}
              className={cn(
                optionClassName,
                "flex flex-col items-start rounded-md px-4 py-3 text-left",
              )}
            >
              <span className="font-semibold">{slot.label}</span>
              <span className="text-body-sm text-text-muted">
                {slot.available ? slot.window : "Esgotado"}
              </span>
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
      </fieldset>
    </div>
  );
}
