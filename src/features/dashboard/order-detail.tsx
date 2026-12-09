"use client";

import { ArrowRight, Ban, Copy, Link2, MapPin, Pencil, Printer, Store, Truck } from "lucide-react";
import { useState, type ReactNode } from "react";

import {
  orderSourceLabel,
  orderStatuses,
  orderStatusLabel,
  paymentMethodLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { Alert } from "@/design-system/components/alert";
import { Badge } from "@/design-system/components/badge";
import { Button, buttonVariants } from "@/design-system/components/button";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { Field } from "@/design-system/components/field";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Select } from "@/design-system/components/select";
import { SidePanel } from "@/design-system/components/side-panel";
import { toast } from "@/design-system/components/toast";
import { copyCourierLink, courierLink } from "@/features/courier/courier-link";
import { OrderTimeline } from "@/features/orders/order-timeline";
import { printSheet } from "@/features/print/print-host";
import { cn } from "@/lib/cn";
import { formatLongDate, formatPrice, formatTime } from "@/lib/format";
import { useMediaQuery, wideScreen } from "@/lib/use-media-query";
import { useNow } from "@/lib/use-now";
import { useShortcuts } from "@/lib/use-shortcuts";
import { mapLink } from "@/lib/map-link";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { useItemPhoto } from "./use-item-photo";
import { Deadline } from "./deadline";
import { messageLabel, momentFor, orderMessage, orderMoments } from "./messages";
import { advanceLabelFor } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { CancelOrder, EditOrder } from "./order-change";
import { CardSheet } from "./print-sheets";
import { StatusBadge } from "./status-badge";
import { useMessageTemplates } from "./use-messages";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="text-caption font-semibold text-text-muted uppercase">{title}</h3>
      <div className="flex flex-col gap-0.5 text-body-sm">{children}</div>
    </section>
  );
}

/** What goes to the courier on WhatsApp: the stop in one line and the page to close it. */
function courierMessage(order: Order, link: string): string {
  return [
    `Entrega Nº ${order.number}: ${order.recipientName}, ${order.deliveryWindow}`,
    [order.address, order.neighborhood].filter(Boolean).join(", "),
    `Quando entregar, marque aqui: ${link}`,
  ].join("\n");
}

async function copy(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    toast("Não foi possível copiar. Selecione o texto e copie.");
  }
}

function Body({ order }: { order: Order }) {
  const { store, setOrderStatus, markOrderPaid } = useDashboard();
  const photoOf = useItemPhoto();
  const now = useNow();
  const templates = useMessageTemplates();
  const times = useDashboardStore((state) => state.stepTimes[order.id]);
  const pickup = order.fulfillment === "pickup";
  const Way = pickup ? Store : Truck;
  const moment = momentFor(order.status);
  const reopenOrder = useDashboardStore((state) => state.reopenOrder);
  const [change, setChange] = useState<"edit" | "cancel" | null>(null);

  const reached: Partial<Record<OrderStatus, string>> = Object.fromEntries(
    Object.entries(times ?? {}).map(([status, time]) => [status, formatTime(time)]),
  );
  if (order.createdAt) reached.new = formatTime(order.createdAt);

  return (
    <div className="flex flex-col gap-6">
      {order.cancelled ? (
        <Alert tone="danger" title={`Cancelado às ${formatTime(order.cancelled.at)}`}>
          <p>{order.cancelled.reason}</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-2"
            onClick={() => {
              reopenOrder(order.id);
              toast(`Pedido Nº ${order.number} reaberto`);
            }}
          >
            Reabrir o pedido
          </Button>
        </Alert>
      ) : null}
      <section className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 text-body-sm">
        <p className="flex flex-wrap items-center gap-2">
          {order.cancelled ? (
            <span className="font-semibold">
              {formatLongDate(order.deliveryDate)} · {order.deliveryWindow}
            </span>
          ) : now ? (
            <Deadline order={order} now={now} />
          ) : null}
          {order.cancelled ? (
            <Badge tone="danger">Cancelado</Badge>
          ) : (
            <StatusBadge status={order.status} />
          )}
          {order.paid === false ? <Badge tone="warning">A pagar</Badge> : null}
        </p>
        <div className="flex items-start gap-2">
          <Way className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden />
          <span className="flex min-w-0 flex-col">
            <span>
              {pickup ? "Retira na loja: " : ""}
              {order.recipientName}
              {order.recipientPhone ? ` · ${order.recipientPhone}` : ""}
            </span>
            {pickup ? null : (
              <span className="text-text-muted">
                {[order.address, order.neighborhood].filter(Boolean).join(" · ")}
              </span>
            )}
            {order.courier || order.receivedBy ? (
              <span className="text-text-muted">
                {[
                  order.courier ? `Entregador: ${order.courier}` : null,
                  order.receivedBy ? `Recebido por ${order.receivedBy}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            ) : null}
          </span>
          {pickup ? null : (
            <div className="-my-1 ml-auto flex shrink-0 gap-0.5">
              <a
                href={mapLink(order, store.city)}
                target="_blank"
                rel="noreferrer"
                aria-label="Abrir no mapa"
                title="Abrir no mapa"
                className={iconButton}
              >
                <MapPin aria-hidden />
              </a>
              {order.cancelled ? null : (
                <>
                  <button
                    type="button"
                    onClick={() => void copyCourierLink(store.slug, order)}
                    aria-label="Copiar o link do entregador"
                    title="Copiar o link do entregador"
                    className={iconButton}
                  >
                    <Link2 aria-hidden />
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(courierMessage(order, courierLink(store.slug, order.id)))}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Enviar o link ao entregador pelo WhatsApp"
                    title="Enviar ao entregador pelo WhatsApp"
                    className={iconButton}
                  >
                    <WhatsAppIcon aria-hidden />
                  </a>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      <Block title="Itens">
        {order.items.map((item) => (
          <div key={`${item.productId}-${item.variant}`} className="flex items-center gap-3">
            <ItemPhoto image={photoOf(item.productId)} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">
                {item.quantity}× {item.name}
              </span>
              {item.variant ? <span className="text-text-muted">{item.variant}</span> : null}
            </span>
            <span className="tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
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
      </Block>

      {order.cardMessage ? (
        <Block title="Cartão">
          <p className="rounded-md bg-surface-sunken p-3 whitespace-pre-line">
            {order.cardMessage}
          </p>
          <p className="text-text-muted">
            {order.anonymous ? "Sem assinatura (anônimo)" : `Assinado por ${order.buyerName}`}
          </p>
          <div className="flex gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void copy(order.cardMessage ?? "", "Mensagem do cartão copiada")}
            >
              <Copy aria-hidden />
              Copiar
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => printSheet(<CardSheet order={order} />)}
            >
              <Printer aria-hidden />
              Imprimir
            </Button>
          </div>
        </Block>
      ) : null}

      <Block title="Pagamento">
        <p>
          {order.paymentMethod ? paymentMethodLabel[order.paymentMethod] : "Forma não informada"} ·{" "}
          {order.paid === false ? (
            <strong className="text-warning">aguardando pagamento</strong>
          ) : (
            "pago"
          )}
        </p>
        {order.paid === false ? (
          <Button
            variant="secondary"
            size="sm"
            className="mt-1 self-start"
            onClick={() => {
              markOrderPaid(order.id);
              toast(`Pedido Nº ${order.number} marcado como pago`);
            }}
          >
            Marcar como pago
          </Button>
        ) : null}
      </Block>

      <Block title="Avisar o cliente">
        <p>
          {order.buyerName}
          {order.buyerPhone ? ` · ${order.buyerPhone}` : ""}
          <span className="text-text-muted">
            {" "}
            · pediu por {orderSourceLabel[order.source ?? "storefront"].toLowerCase()}
          </span>
        </p>
        {order.buyerPhone ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {orderMoments.map((item) => (
              <a
                key={item}
                href={whatsappLink(
                  whatsappNumber(order.buyerPhone ?? ""),
                  orderMessage(item, order, store.name, templates),
                )}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({
                  variant: item === moment ? "whatsapp" : "secondary",
                  size: "sm",
                })}
              >
                <WhatsAppIcon aria-hidden />
                {item === "out" && pickup ? "Pronto para retirada" : messageLabel[item]}
              </a>
            ))}
          </div>
        ) : (
          <p className="text-text-muted">Sem telefone para avisar.</p>
        )}
      </Block>

      {order.cancelled ? null : (
        <>
          <Block title="Andamento">
            <div className="pt-1 pb-4">
              <OrderTimeline status={order.status} times={reached} />
            </div>
            <Field label="Corrigir a etapa">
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
          </Block>
          <Block title="Mudou alguma coisa?">
            <div className="flex flex-wrap gap-2 pt-1">
              <Button variant="secondary" size="sm" onClick={() => setChange("edit")}>
                <Pencil aria-hidden />
                Editar o pedido
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setChange("cancel")}>
                <Ban aria-hidden />
                Cancelar o pedido
              </Button>
            </div>
          </Block>
          <EditOrder order={order} open={change === "edit"} onClose={() => setChange(null)} />
          <CancelOrder order={order} open={change === "cancel"} onClose={() => setChange(null)} />
        </>
      )}
    </div>
  );
}

type OrderDetailProps = {
  order: Order | null;
  onClose: () => void;
  /** Step to the order before or after in the list beside it. */
  onPrevious?: () => void;
  onNext?: () => void;
};

/**
 * Everything about one order. On a wide screen it docks beside the board, which
 * stays usable; on a phone it slides over as a drawer.
 */
/** Small square buttons for the delivery's tools: map, courier link, WhatsApp. */
const iconButton = cn(
  buttonVariants({ variant: "ghost", size: "sm" }),
  "w-(--c-control-height-sm) px-0",
);

export function OrderDetail({ order, onClose, onPrevious, onNext }: OrderDetailProps) {
  const advance = useAdvanceOrder();
  const wide = useMediaQuery(wideScreen);
  const label = order && !order.cancelled ? advanceLabelFor(order) : null;
  const description = order
    ? order.createdAt
      ? `Feito às ${formatTime(order.createdAt)} por ${order.buyerName}`
      : `Feito por ${order.buyerName}`
    : undefined;
  const advanceButton =
    order && label ? (
      <Button className="w-full sm:w-auto" onClick={() => advance(order)}>
        {label}
        <ArrowRight aria-hidden />
      </Button>
    ) : undefined;

  useShortcuts(
    {
      Escape: onClose,
      a: () => (order && label ? advance(order) : undefined),
    },
    wide && order !== null,
  );

  if (wide) {
    return order ? (
      <SidePanel
        key={order.id}
        title={`Pedido Nº ${order.number}`}
        description={description}
        onPrevious={onPrevious}
        onNext={onNext}
        onClose={onClose}
        footer={advanceButton}
      >
        <Body order={order} />
      </SidePanel>
    ) : null;
  }

  return (
    <Dialog open={order !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      {order ? (
        <SheetContent
          title={`Pedido Nº ${order.number}`}
          description={description}
          footer={advanceButton}
        >
          <Body order={order} />
        </SheetContent>
      ) : null}
    </Dialog>
  );
}
