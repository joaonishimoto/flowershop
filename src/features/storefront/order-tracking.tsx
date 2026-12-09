"use client";

import { CircleCheck, Clock, Copy, PackageSearch } from "lucide-react";
import { useParams } from "next/navigation";

import { Alert } from "@/design-system/components/alert";
import { Button } from "@/design-system/components/button";
import { Card } from "@/design-system/components/card";
import { EmptyState } from "@/design-system/components/empty-state";
import { Skeleton } from "@/design-system/components/skeleton";
import { toast } from "@/design-system/components/toast";
import { OrderTimeline } from "@/features/orders/order-timeline";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { useOrdersStore } from "@/features/orders/orders-store";
import { LinkButton } from "@/features/shell/link-button";
import { formatLongDate, formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useHydrated } from "@/lib/use-hydrated";

/** Stand-in for a real Pix code, which the payment gateway will generate. */
const SAMPLE_PIX_CODE = "00020126580014br.gov.bcb.pix0136exemplo-flowershop-pedido-de-demonstracao";

export function OrderTracking({ storeId, slug }: { storeId: string; slug: string }) {
  const { id } = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const order = useOrdersStore((state) =>
    state.orders.find((item) => item.id === id && item.storeId === storeId),
  );
  const markPaid = useOrdersStore((state) => state.markPaid);
  // The shop cancels in its panel, kept in this same browser until there is a backend.
  const cancelled = useDashboardStore((state) => state.cancellations[id]);

  if (!hydrated) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando o pedido">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Pedido não encontrado"
        description="Nesta demonstração, os pedidos ficam salvos só no navegador em que foram feitos."
        action={<LinkButton href={routes.catalog(slug)}>Ver catálogo</LinkButton>}
      />
    );
  }

  if (cancelled) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={`O pedido Nº ${order.number} foi cancelado`}
        description="A loja cancelou este pedido. Se tiver dúvida ou já tiver pago, fale com a loja pelo WhatsApp."
        action={<LinkButton href={routes.catalog(slug)}>Ver catálogo</LinkButton>}
      />
    );
  }

  const awaitingPayment = order.paid === false;

  const copyPix = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_PIX_CODE);
      toast("Código Pix copiado");
    } catch {
      toast("Não foi possível copiar. Selecione o código e copie manualmente.");
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col items-start gap-3">
        <span className="flex size-12 items-center justify-center rounded-pill bg-brand-subtle text-brand-text">
          {awaitingPayment ? (
            <Clock className="size-6" aria-hidden />
          ) : (
            <CircleCheck className="size-6" aria-hidden />
          )}
        </span>
        <h1 className="font-heading text-title font-semibold text-balance">
          {awaitingPayment ? "Falta só o pagamento" : "Pedido confirmado"}
        </h1>
        <p className="max-w-prose text-text-muted">
          Pedido Nº {order.number}. {order.recipientName} recebe em{" "}
          <strong className="text-text">
            {formatLongDate(order.deliveryDate)}, {order.deliveryWindow}
          </strong>
          .
        </p>
      </header>

      {awaitingPayment ? (
        <Card className="flex flex-col gap-4">
          <h2 className="font-heading text-heading font-semibold">
            Pague {formatPrice(order.total)} com Pix
          </h2>
          <p className="text-body-sm text-text-muted">
            Copie o código e cole no aplicativo do seu banco. O pedido é confirmado assim que o
            pagamento cair.
          </p>
          <code className="rounded-md bg-surface-sunken p-3 font-mono text-body-sm break-all">
            {SAMPLE_PIX_CODE}
          </code>
          <div className="flex flex-wrap gap-2">
            <Button onClick={copyPix}>
              <Copy aria-hidden />
              Copiar código Pix
            </Button>
            <Button variant="secondary" onClick={() => markPaid(order.id)}>
              Simular pagamento aprovado
            </Button>
          </div>
          <Alert tone="info" title="Código de exemplo">
            Esta é uma demonstração. O código não gera cobrança.
          </Alert>
        </Card>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <h2 className="font-heading text-heading font-semibold">Acompanhe</h2>
          {awaitingPayment ? (
            <p className="text-body-sm text-text-muted">
              A produção começa depois que o pagamento for confirmado.
            </p>
          ) : (
            <OrderTimeline status={order.status} />
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-heading text-heading font-semibold">Detalhes</h2>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variant ?? ""}`}
                className="flex gap-3 text-body-sm"
              >
                <span className="text-text-muted tabular-nums">{item.quantity}×</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{item.name}</span>
                  {item.variant ? <span className="text-text-muted">{item.variant}</span> : null}
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t border-border pt-4 text-body-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-text-muted">Endereço</dt>
              <dd className="text-right">
                {order.address}, {order.neighborhood}
              </dd>
            </div>
            {order.cardMessage ? (
              <div className="flex justify-between gap-4">
                <dt className="shrink-0 text-text-muted">Cartão</dt>
                <dd className="text-right">“{order.cardMessage}”</dd>
              </div>
            ) : null}
            {order.anonymous ? (
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">Remetente</dt>
                <dd>Entrega anônima</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
              <dt className="text-body font-semibold">Total</dt>
              <dd className="text-heading font-semibold tabular-nums">
                {formatPrice(order.total)}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <LinkButton href={routes.catalog(slug)} variant="secondary" className="self-start">
        Continuar comprando
      </LinkButton>
    </div>
  );
}
