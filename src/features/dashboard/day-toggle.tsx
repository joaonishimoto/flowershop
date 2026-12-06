"use client";

import { Button } from "@/design-system/components/button";

export type WhichDay = "today" | "tomorrow";

type DayToggleProps = { value: WhichDay; onChange: (value: WhichDay) => void };

/** Switches a day's screen between today and tomorrow. */
export function DayToggle({ value, onChange }: DayToggleProps) {
  return (
    <div role="group" aria-label="Dia" className="flex gap-1">
      {(
        [
          ["today", "Hoje"],
          ["tomorrow", "Amanhã"],
        ] as const
      ).map(([day, label]) => (
        <Button
          key={day}
          size="sm"
          variant={value === day ? "secondary" : "ghost"}
          aria-pressed={value === day}
          onClick={() => onChange(day)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
