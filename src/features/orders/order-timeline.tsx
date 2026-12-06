import { Check } from "lucide-react";

import { orderStatuses, type OrderStatus } from "@/data/schemas/order";
import { cn } from "@/lib/cn";

const stepLabel: Record<OrderStatus, string> = {
  new: "Pedido recebido",
  in_production: "Em produção",
  ready: "Pronto para entrega",
  out_for_delivery: "Saiu para entrega",
  delivered: "Entregue",
};

type OrderTimelineProps = {
  status: OrderStatus;
  /** Time each step was reached, such as "10:42". Steps not reached have none. */
  times?: Partial<Record<OrderStatus, string>>;
};

/** Progress of an order, for the customer's tracking page and the order details. */
export function OrderTimeline({ status, times = {} }: OrderTimelineProps) {
  const currentIndex = orderStatuses.indexOf(status);

  return (
    <ol className="flex flex-col">
      {orderStatuses.map((step, index) => {
        const done = index < currentIndex || status === "delivered";
        const current = index === currentIndex && !done;
        const last = index === orderStatuses.length - 1;

        return (
          <li key={step} aria-current={current ? "step" : undefined} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border-2",
                  done && "border-brand bg-brand text-on-brand",
                  current && "border-brand bg-surface",
                  !done && !current && "border-border-strong bg-surface",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : null}
                {current ? <span className="size-2 rounded-full bg-brand" /> : null}
              </span>
              {last ? null : (
                <span className={cn("w-0.5 flex-1", done ? "bg-brand" : "bg-border")} />
              )}
            </div>
            <div className={cn("flex flex-1 justify-between gap-4", last ? "" : "pb-6")}>
              <span
                className={cn(
                  "text-body-sm",
                  current && "font-semibold",
                  !done && !current && "text-text-muted",
                )}
              >
                {stepLabel[step]}
                <span className="sr-only">
                  {done ? " (concluído)" : current ? " (etapa atual)" : " (pendente)"}
                </span>
              </span>
              {times[step] ? (
                <time className="text-body-sm text-text-muted tabular-nums">{times[step]}</time>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
