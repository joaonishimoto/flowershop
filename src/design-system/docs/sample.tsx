import { Flower2, ShoppingBag, Truck } from "lucide-react";

import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { Card } from "@/design-system/components/card";

/**
 * A slice of storefront and a slice of dashboard, side by side, built only
 * with tokens. Switching the brand or the mode restyles both.
 */
export function Sample() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="flex flex-col gap-4 shadow-sm sm:flex-row">
        <div
          aria-hidden
          className="flex aspect-square w-full shrink-0 items-center justify-center rounded-md bg-brand-subtle text-brand-text sm:w-40"
        >
          <Flower2 className="size-16" strokeWidth={1} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <Badge tone="accent">Dia das Mães</Badge>
          <h3 className="font-heading text-title font-semibold">Buquê Primavera</h3>
          <p className="text-body-sm text-text-muted">
            Rosas, lisianthus e eucalipto, com cartão escrito à mão.
          </p>
          <p className="text-heading font-semibold">R$ 189,00</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-2">
            <Button>
              <ShoppingBag aria-hidden />
              Adicionar à cesta
            </Button>
            <Button variant="secondary">Ver detalhes</Button>
          </div>
        </div>
      </Card>

      <Card className="flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-subheading font-semibold">Pedidos de hoje</h3>
          <Button variant="ghost" size="sm">
            Ver todos
          </Button>
        </div>
        <ul className="divide-y divide-border text-body-sm">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center gap-3 py-2.5">
              <span className="font-mono text-text-muted">{order.id}</span>
              <span className="min-w-0 flex-1 truncate">{order.customer}</span>
              <Badge tone={order.tone}>{order.status}</Badge>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 text-body-sm text-text-muted">
          <Truck className="size-4" aria-hidden />
          Próxima saída para entrega às 14h
        </p>
      </Card>
    </div>
  );
}

const orders = [
  { id: "#1042", customer: "Ana Martins", status: "Novo", tone: "info" },
  { id: "#1041", customer: "Rafael Souza", status: "Em produção", tone: "warning" },
  { id: "#1040", customer: "Beatriz Lima", status: "Entregue", tone: "success" },
  { id: "#1039", customer: "Carlos Nunes", status: "Cancelado", tone: "danger" },
] as const;
