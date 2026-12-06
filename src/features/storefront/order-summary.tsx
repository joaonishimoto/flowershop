import type { ReactNode } from "react";

import { Card } from "@/design-system/components/card";
import { formatPrice } from "@/lib/format";
import type { PricedLine, Totals } from "@/lib/pricing";

type OrderSummaryProps = {
  lines: PricedLine[];
  totals: Totals;
  /** False while the neighbourhood, and so the fee, is still unknown. */
  feeKnown: boolean;
  couponCode?: string;
  children?: ReactNode;
};

/** Totals box shared by the cart and the checkout. */
export function OrderSummary({ lines, totals, feeKnown, couponCode, children }: OrderSummaryProps) {
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-heading text-heading font-semibold">Resumo</h2>
      <ul className="flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line.key} className="flex gap-3 text-body-sm">
            <span className="text-text-muted tabular-nums">{line.quantity}×</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">{line.product.name}</span>
              {line.variant ? <span className="text-text-muted">{line.variant}</span> : null}
            </span>
            <span className="whitespace-nowrap tabular-nums">{formatPrice(line.total)}</span>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-2 border-t border-border pt-4 text-body-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Subtotal</dt>
          <dd className="whitespace-nowrap tabular-nums">{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 ? (
          <div className="flex justify-between gap-4 text-success">
            <dt>Cupom {couponCode}</dt>
            <dd className="whitespace-nowrap tabular-nums">− {formatPrice(totals.discount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Entrega</dt>
          <dd className={feeKnown ? "whitespace-nowrap tabular-nums" : "text-text-muted"}>
            {feeKnown ? formatPrice(totals.deliveryFee) : "Escolha o bairro"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-3">
          <dt className="text-body font-semibold">Total</dt>
          <dd className="text-heading font-semibold whitespace-nowrap tabular-nums">
            {formatPrice(totals.total)}
          </dd>
        </div>
      </dl>
      {children}
    </Card>
  );
}
