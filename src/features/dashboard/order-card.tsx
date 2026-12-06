"use client";

import { Ellipsis, MessageSquareText, Store, Truck } from "lucide-react";

import { orderStatusLabel, orderStatuses, type Order } from "@/data/schemas/order";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import { useDashboard } from "./dashboard-provider";
import { Deadline } from "./deadline";
import { momentFor, orderMessage } from "./messages";
import { advanceLabel } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { useMessageTemplates } from "./use-messages";

/** Items of an order in one line: "2× Buquê Primavera +1". */
export function itemsSummary(order: Order): string {
  const [first, ...rest] = order.items;
  const head = first.quantity > 1 ? `${first.quantity}× ${first.name}` : first.name;
  return rest.length > 0 ? `${head} +${rest.length}` : head;
}

/** Link that opens WhatsApp with the message that fits the order's step. Null without a phone. */
export function useOrderWhatsApp(order: Order): string | null {
  const { store } = useDashboard();
  const templates = useMessageTemplates();
  if (!order.buyerPhone) return null;
  return whatsappLink(
    whatsappNumber(order.buyerPhone),
    orderMessage(momentFor(order.status), order, store.name, templates),
  );
}

type OrderMenuProps = { order: Order; onOpen: (order: Order) => void };

/** Everything that is not the next step: open, write to the customer, fix a step. */
export function OrderMenu({ order, onOpen }: OrderMenuProps) {
  const { setOrderStatus, markOrderPaid } = useDashboard();
  const whatsapp = useOrderWhatsApp(order);
  const previous = orderStatuses[orderStatuses.indexOf(order.status) - 1];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Mais ações do pedido ${order.number}`}
        className="-m-1 flex size-8 shrink-0 items-center justify-center rounded-md text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
      >
        <Ellipsis className="size-4" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => onOpen(order)}>Abrir o pedido</DropdownMenuItem>
        {whatsapp ? (
          <DropdownMenuItem asChild>
            <a href={whatsapp} target="_blank" rel="noreferrer">
              <WhatsAppIcon aria-hidden />
              Avisar o cliente
            </a>
          </DropdownMenuItem>
        ) : null}
        {order.paid === false ? (
          <DropdownMenuItem
            onSelect={() => {
              markOrderPaid(order.id);
              toast(`Pedido Nº ${order.number} marcado como pago`);
            }}
          >
            Marcar como pago
          </DropdownMenuItem>
        ) : null}
        {previous ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setOrderStatus(order.id, previous)}>
              Voltar para {orderStatusLabel[previous]}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type OrderCardProps = OrderMenuProps & {
  now: Date;
  /** Shown at the top right, before the menu: the drag handle of the board. */
  handle?: React.ReactNode;
  className?: string;
};

/**
 * One order with what decides its priority: deadline, items, where it goes,
 * card and payment. One button moves it to the next step.
 */
export function OrderCardBody({ order, now, onOpen, handle }: OrderCardProps) {
  const advance = useAdvanceOrder();
  const pickup = order.fulfillment === "pickup";
  const Way = pickup ? Store : Truck;
  const label = advanceLabel[order.status];

  return (
    <>
      <div className="flex items-center gap-2">
        <Deadline order={order} now={now} />
        <span className="ml-auto flex items-center gap-1">
          {handle}
          <OrderMenu order={order} onOpen={onOpen} />
        </span>
      </div>
      <button
        type="button"
        onClick={() => onOpen(order)}
        className="flex flex-col gap-0.5 rounded-sm text-left focus-ring"
      >
        <span className="font-semibold">{itemsSummary(order)}</span>
        <span className="flex items-center gap-1.5 text-text-muted">
          <Way className="size-3.5 shrink-0" aria-hidden />
          <span className="sr-only">{pickup ? "Retirada: " : "Entrega: "}</span>
          {order.recipientName} · {pickup ? "retira na loja" : order.neighborhood}
        </span>
      </button>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-text-muted">
        <span className="font-mono">Nº {order.number}</span>
        {order.cardMessage ? (
          <span className="flex items-center gap-1">
            <MessageSquareText className="size-3.5" aria-hidden />
            Cartão
          </span>
        ) : null}
        {order.paid === false ? <Badge tone="warning">A pagar</Badge> : <span>Pago</span>}
        <span className="ml-auto text-body-sm text-text tabular-nums">
          {formatPrice(order.total)}
        </span>
      </div>
      {label ? (
        <Button size="sm" className="w-full" onClick={() => advance(order)}>
          {label}
        </Button>
      ) : null}
    </>
  );
}

export const orderCardClassName =
  "flex flex-col gap-2 rounded-md border border-border bg-surface p-3 text-body-sm shadow-sm";

export function OrderCard({ className, ...props }: OrderCardProps) {
  return (
    <li className={cn(orderCardClassName, className)}>
      <OrderCardBody {...props} />
    </li>
  );
}
