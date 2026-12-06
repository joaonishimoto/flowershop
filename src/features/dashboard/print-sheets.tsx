import type { Order } from "@/data/schemas/order";
import { formatLongDate } from "@/lib/format";

/** The card that goes with the flowers, alone on the page, ready to cut or copy by hand. */
export function CardSheet({ order }: { order: Order }) {
  return (
    <article className="flex min-h-dvh flex-col items-center justify-center gap-6 p-12 text-center">
      <p className="max-w-prose font-heading text-title whitespace-pre-line">{order.cardMessage}</p>
      {order.anonymous ? null : <p className="text-heading">{order.buyerName}</p>}
      <p className="text-caption">
        Para {order.recipientName} · Pedido Nº {order.number}
      </p>
    </article>
  );
}

/** What the bench needs to make one order, on one sheet. */
export function ProductionSheet({ order }: { order: Order }) {
  const pickup = order.fulfillment === "pickup";
  return (
    <article className="flex break-after-page flex-col gap-4 p-8 last:break-after-auto">
      <header className="flex items-baseline justify-between gap-4 border-b border-current pb-2">
        <h1 className="text-title font-semibold">Pedido Nº {order.number}</h1>
        <p className="text-heading font-semibold">
          {formatLongDate(order.deliveryDate)} · {order.deliveryWindow}
        </p>
      </header>
      <ul className="flex flex-col gap-2 text-heading">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.variant}`}>
            <strong>
              {item.quantity}× {item.name}
            </strong>
            {item.variant ? ` · ${item.variant}` : ""}
          </li>
        ))}
      </ul>
      {order.cardMessage ? (
        <section className="rounded-md border border-current p-4">
          <h2 className="text-caption font-semibold uppercase">Cartão</h2>
          <p className="text-heading whitespace-pre-line">{order.cardMessage}</p>
          <p>{order.anonymous ? "Sem assinatura" : `Assinado por ${order.buyerName}`}</p>
        </section>
      ) : null}
      <footer>
        <p className="font-semibold">
          {pickup ? "Retirada na loja" : "Entrega"}: {order.recipientName}
          {order.recipientPhone ? ` · ${order.recipientPhone}` : ""}
        </p>
        {pickup ? null : <p>{[order.address, order.neighborhood].filter(Boolean).join(" · ")}</p>}
      </footer>
    </article>
  );
}
