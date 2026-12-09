"use client";

import {
  Check,
  Clock,
  MapPin,
  PackageSearch,
  Phone,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import type { Store } from "@/data/schemas/store";
import { Alert } from "@/design-system/components/alert";
import { Button, buttonVariants } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input } from "@/design-system/components/input";
import { Skeleton } from "@/design-system/components/skeleton";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { StatusBadge } from "@/features/dashboard/status-badge";
import { writeOrderStatus } from "@/features/orders/write-order";
import { cn } from "@/lib/cn";
import { formatLongDate, formatPrice, formatTime } from "@/lib/format";
import { mapLink } from "@/lib/map-link";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import { useCourierOrder } from "./use-courier-order";

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1.5">
      <h2 className="text-caption font-semibold text-text-muted uppercase">{title}</h2>
      <div className="flex flex-col gap-0.5 text-body">{children}</div>
    </section>
  );
}

/**
 * What a courier sees from the link the shop sends: where and when to deliver,
 * what goes in the car, and the buttons to say it left and it arrived. No sign
 * in: the link is the key. Marking it delivered moves the order in the panel.
 */
export function CourierScreen({ store, orderId }: { store: Store; orderId: string }) {
  const { loading, order, deliveredAt } = useCourierOrder(store.id, orderId);
  const patchOrder = useDashboardStore((state) => state.patchOrder);
  const [receivedBy, setReceivedBy] = useState("");

  if (loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando a entrega">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Entrega não encontrada"
        description="Confira o link com a loja. Nesta demonstração, os pedidos ficam salvos só no navegador em que foram feitos."
      />
    );
  }

  if (order.cancelled) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={`O pedido Nº ${order.number} foi cancelado`}
        description="Não precisa mais entregar. Se o pedido já estiver com você, volte com ele para a loja."
      />
    );
  }

  if (order.fulfillment === "pickup") {
    return (
      <EmptyState
        icon={StoreIcon}
        title={`O pedido Nº ${order.number} é retirada na loja`}
        description="O cliente vem buscar na loja, então não há nada para entregar."
      />
    );
  }

  const delivered = order.status === "delivered";
  const onTheWay = order.status === "out_for_delivery";
  const phone = order.recipientPhone;
  const shopWhatsApp = store.whatsapp
    ? whatsappLink(
        whatsappNumber(store.whatsapp),
        `Oi! Sou o entregador do pedido Nº ${order.number} (${order.recipientName}).`,
      )
    : null;

  const deliver = () => {
    writeOrderStatus(order.id, "delivered");
    const name = receivedBy.trim();
    if (name) patchOrder(order.id, { receivedBy: name });
  };
  // A wrong tap on the doorstep is undone right there, with no call to the shop.
  const undoDelivered = () => {
    writeOrderStatus(order.id, "out_for_delivery");
    patchOrder(order.id, { receivedBy: undefined });
  };

  return (
    <div className="flex flex-col gap-6 pb-(--c-courier-bar-space)">
      <header className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-body-sm text-text-muted">
          <Truck className="size-4" aria-hidden />
          {store.name}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-title font-semibold">Entrega Nº {order.number}</h1>
          <StatusBadge status={order.status} />
        </div>
      </header>

      {delivered ? (
        <Alert
          tone="success"
          title={deliveredAt ? `Entregue às ${formatTime(deliveredAt)}` : "Entregue"}
        >
          {order.receivedBy ? <p>Recebido por {order.receivedBy}</p> : null}
          <p>A loja já vê este pedido como entregue.</p>
          <Button variant="secondary" size="sm" className="mt-2" onClick={undoDelivered}>
            Marquei sem querer
          </Button>
        </Alert>
      ) : null}

      <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
        <div className="flex gap-2">
          <Clock className="mt-1 size-4 shrink-0 text-brand-text" aria-hidden />
          <div className="flex min-w-0 flex-col text-body">
            <span className="font-semibold first-letter:uppercase">
              {formatLongDate(order.deliveryDate)}
            </span>
            <span className="text-text-muted tabular-nums">{order.deliveryWindow}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <MapPin className="mt-1 size-4 shrink-0 text-brand-text" aria-hidden />
          <div className="flex min-w-0 flex-col text-body">
            <span className="font-semibold">{order.recipientName}</span>
            <span>{order.address ?? "Endereço a combinar com a loja"}</span>
            <span className="text-text-muted">{order.neighborhood}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={mapLink(order, store.city)}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "secondary" })}
          >
            <MapPin aria-hidden />
            Abrir no mapa
          </a>
          {phone ? (
            <a
              href={`tel:${phone.replace(/\D/g, "")}`}
              className={buttonVariants({ variant: "secondary" })}
            >
              <Phone aria-hidden />
              Ligar
            </a>
          ) : shopWhatsApp ? (
            <a
              href={shopWhatsApp}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary" })}
            >
              <WhatsAppIcon aria-hidden />
              Falar com a loja
            </a>
          ) : null}
        </div>
      </section>

      <Block title="Levar">
        {order.items.map((item) => (
          <p key={`${item.productId}-${item.variant}`}>
            <span className="font-semibold">
              {item.quantity}× {item.name}
            </span>
            {item.variant ? <span className="text-text-muted"> · {item.variant}</span> : null}
          </p>
        ))}
        {order.cardMessage ? <p className="text-text-muted">Com cartão</p> : null}
      </Block>

      {order.paid === false ? (
        <Alert tone="warning" title={`A receber: ${formatPrice(order.total)}`}>
          <p>O pedido ainda não foi pago. Combine com a loja antes de entregar.</p>
        </Alert>
      ) : null}

      {phone && shopWhatsApp ? (
        <a
          href={shopWhatsApp}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "self-start")}
        >
          <WhatsAppIcon aria-hidden />
          Falar com a loja
        </a>
      ) : null}

      {delivered ? null : (
        <div className="fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto flex w-full max-w-(--c-courier-width) flex-col gap-3 px-4 py-3">
            <Field label="Quem recebeu" optional>
              {(control) => (
                <Input
                  {...control}
                  placeholder="Ex.: Helena, ou o porteiro"
                  autoComplete="off"
                  value={receivedBy}
                  onChange={(event) => setReceivedBy(event.target.value)}
                />
              )}
            </Field>
            <div className="flex flex-col gap-2">
              {onTheWay ? null : (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => writeOrderStatus(order.id, "out_for_delivery")}
                >
                  <Truck aria-hidden />
                  Saí para entrega
                </Button>
              )}
              <Button size="lg" onClick={deliver}>
                <Check aria-hidden />
                Marcar como entregue
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
