import { AlarmClock, Clock } from "lucide-react";

import type { Order } from "@/data/schemas/order";
import { cn } from "@/lib/cn";
import { deadlineLabel, urgencyOf } from "@/lib/order-deadline";

type DeadlineProps = { order: Order; now: Date; className?: string };

/** When an order is due, said the way people say it. Late and nearly late stand out. */
export function Deadline({ order, now, className }: DeadlineProps) {
  const urgency = urgencyOf(order, now);
  const Icon = urgency === "late" ? AlarmClock : Clock;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-body-sm font-semibold whitespace-nowrap",
        urgency === "late" && "rounded-full bg-danger-subtle px-2 py-0.5 text-danger",
        urgency === "soon" && "rounded-full bg-warning-subtle px-2 py-0.5 text-warning",
        urgency === "done" && "font-normal text-text-muted",
        className,
      )}
    >
      {urgency === "late" || urgency === "soon" ? (
        <Icon className="size-3.5 shrink-0" aria-hidden />
      ) : null}
      {deadlineLabel(order, now)}
      {urgency === "soon" ? <span className="sr-only"> (vence em até duas horas)</span> : null}
    </span>
  );
}
