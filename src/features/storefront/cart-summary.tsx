import { ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";

import type { OrderItem } from "@/data/schemas/order";
import { Card } from "@/design-system/components/card";
import { EmptyState } from "@/design-system/components/empty-state";
import { formatPrice } from "@/lib/format";

type CartSummaryProps = {
  items: readonly OrderItem[];
  /** Delivery fee in cents. `null` while the neighbourhood is unknown. */
  deliveryFee: number | null;
  /** Discount in cents, shown only when greater than zero. */
  discount?: number;
  action?: ReactNode;
};

export function CartSummary({ items, deliveryFee, discount = 0, action }: CartSummaryProps) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Sua cesta está vazia"
        description="Escolha um arranjo no catálogo para começar o pedido."
        action={action}
      />
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = subtotal + (deliveryFee ?? 0) - discount;

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-heading text-heading font-semibold">Resumo do pedido</h2>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={`${item.productId}-${item.variant ?? ""}`} className="flex gap-3 text-body-sm">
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
        <Row label="Subtotal" value={formatPrice(subtotal)} />
        <Row
          label="Entrega"
          value={deliveryFee === null ? "Informe o bairro" : formatPrice(deliveryFee)}
          muted={deliveryFee === null}
        />
        {discount > 0 ? <Row label="Desconto" value={`− ${formatPrice(discount)}`} /> : null}
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
          <dt className="text-body font-semibold">Total</dt>
          <dd className="text-heading font-semibold whitespace-nowrap tabular-nums">
            {formatPrice(total)}
          </dd>
        </div>
      </dl>
      {action}
    </Card>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-text-muted">{label}</dt>
      <dd className={muted ? "text-text-muted" : "whitespace-nowrap tabular-nums"}>{value}</dd>
    </div>
  );
}
