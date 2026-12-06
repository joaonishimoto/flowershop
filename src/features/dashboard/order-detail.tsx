"use client";

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { orderStatuses, orderStatusLabel, type Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { Select } from "@/design-system/components/select";
import { OrderTimeline } from "@/features/orders/order-timeline";
import { formatLongDate, formatPrice, formatTime } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { advanceLabel, nextStatus } from "./metrics";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-caption font-semibold text-text-muted uppercase">{title}</h3>
      <div className="flex flex-col gap-0.5 text-body-sm">{children}</div>
    </section>
  );
}

const paymentLabel = { pix: "Pix", card: "Cartão" } as const;

type OrderDetailProps = { order: Order | null; onClose: () => void };

/** Everything about one order, in a side panel so the list stays in view. */
export function OrderDetail({ order, onClose }: OrderDetailProps) {
  const { setOrderStatus } = useDashboard();
  const next = order ? nextStatus(order.status) : null;

  return (
    <Dialog open={order !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      {order ? (
        <SheetContent
          title={`Pedido nº ${order.number}`}
          description={
            order.createdAt
              ? `Feito às ${formatTime(order.createdAt)} por ${order.buyerName}`
              : `Feito por ${order.buyerName}`
          }
          footer={
            next ? (
              <Button onClick={() => setOrderStatus(order.id, next)}>
                {advanceLabel[order.status]}
                <ArrowRight aria-hidden />
              </Button>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-6">
            <Field label="Etapa">
              {(control) => (
                <Select
                  {...control}
                  value={order.status}
                  onChange={(event) => {
                    const status = orderStatuses.find((item) => item === event.target.value);
                    if (status) setOrderStatus(order.id, status);
                  }}
                >
                  {orderStatuses.map((status) => (
                    <option key={status} value={status}>
                      {orderStatusLabel[status]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>

            <Block title="Itens">
              {order.items.map((item) => (
                <div key={`${item.productId}-${item.variant}`} className="flex gap-3">
                  <span className="min-w-0 flex-1">
                    {item.quantity}× {item.name}
                    {item.variant ? (
                      <span className="text-text-muted"> · {item.variant}</span>
                    ) : null}
                  </span>
                  <span className="tabular-nums">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
              {order.deliveryFee ? (
                <div className="flex gap-3 text-text-muted">
                  <span className="flex-1">Entrega</span>
                  <span className="tabular-nums">{formatPrice(order.deliveryFee)}</span>
                </div>
              ) : null}
              {order.discount ? (
                <div className="flex gap-3 text-text-muted">
                  <span className="flex-1">Desconto</span>
                  <span className="tabular-nums">- {formatPrice(order.discount)}</span>
                </div>
              ) : null}
              <div className="flex gap-3 border-t border-border pt-1.5 font-semibold">
                <span className="flex-1">Total</span>
                <span className="tabular-nums">{formatPrice(order.total)}</span>
              </div>
              <p className="text-text-muted">
                {order.paymentMethod ? paymentLabel[order.paymentMethod] : "Pagamento"} ·{" "}
                {order.paid ? "pago" : "aguardando pagamento"}
              </p>
            </Block>

            <Block title="Entrega">
              <p className="font-semibold">
                {formatLongDate(order.deliveryDate)} · {order.deliveryWindow}
              </p>
              <p>
                {order.recipientName}
                {order.recipientPhone ? ` · ${order.recipientPhone}` : ""}
              </p>
              <p className="text-text-muted">
                {order.address ? `${order.address} · ` : ""}
                {order.neighborhood}
              </p>
            </Block>

            {order.cardMessage ? (
              <Block title="Cartão">
                <p className="rounded-md bg-surface-sunken p-3 whitespace-pre-line">
                  {order.cardMessage}
                </p>
                <p className="text-text-muted">
                  {order.anonymous ? "Sem assinatura (anônimo)" : `Assinado por ${order.buyerName}`}
                </p>
              </Block>
            ) : null}

            <Block title="Quem comprou">
              <p>
                {order.buyerName}
                {order.buyerPhone ? ` · ${order.buyerPhone}` : ""}
              </p>
            </Block>

            <Block title="Andamento">
              <div className="pt-1">
                <OrderTimeline status={order.status} />
              </div>
            </Block>
          </div>
        </SheetContent>
      ) : null}
    </Dialog>
  );
}
