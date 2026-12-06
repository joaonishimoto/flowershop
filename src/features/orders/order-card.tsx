import { Clock, MapPin, MessageSquareText } from "lucide-react";

import type { Order } from "@/data/schemas/order";
import { Badge } from "@/design-system/components/badge";
import { formatDayMonth, formatPrice } from "@/lib/format";

type OrderCardProps = {
  order: Order;
  /** Highlights the delivery time when the order needs attention now. */
  urgent?: boolean;
};

/** Order as it appears in a kanban column: what to make, for whom and by when. */
export function OrderCard({ order, urgent }: OrderCardProps) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <article className="flex w-full max-w-(--c-order-card-width) flex-col gap-3 rounded-md border border-border bg-surface p-3 shadow-sm">
      <header className="flex items-center justify-between gap-2">
        <span className="font-mono text-body-sm text-text-muted">Nº {order.number}</span>
        <Badge tone={urgent ? "danger" : "neutral"}>
          <Clock className="size-3" aria-hidden />
          {formatDayMonth(order.deliveryDate)} · {order.deliveryWindow}
        </Badge>
      </header>
      <div className="flex flex-col gap-0.5">
        <p className="font-semibold">{order.items[0].name}</p>
        {order.items.length > 1 ? (
          <p className="text-body-sm text-text-muted">
            e mais {order.items.length - 1} {order.items.length - 1 === 1 ? "item" : "itens"} (
            {itemCount} no total)
          </p>
        ) : order.items[0].variant ? (
          <p className="text-body-sm text-text-muted">{order.items[0].variant}</p>
        ) : null}
      </div>
      <footer className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-sm text-text-muted">
        <span className="flex min-w-0 items-center gap-1">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">
            {order.recipientName} · {order.neighborhood}
          </span>
        </span>
        {order.cardMessage ? (
          <span className="flex items-center gap-1">
            <MessageSquareText className="size-3.5" aria-hidden />
            Cartão
          </span>
        ) : null}
        <span className="ml-auto font-semibold whitespace-nowrap text-text tabular-nums">
          {formatPrice(order.total)}
        </span>
      </footer>
    </article>
  );
}
