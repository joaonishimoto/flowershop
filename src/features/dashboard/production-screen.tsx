"use client";

import { Check, Scissors } from "lucide-react";
import { useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { formatCount, formatLongDate } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { shiftDay } from "./metrics";
import { Screen, Section } from "./screen";

/** Orders still on the bench are "to do"; anything from ready on is done here. */
const isMade = (order: Order) => order.status !== "new" && order.status !== "in_production";

function ProductionRow({ order }: { order: Order }) {
  const { setOrderStatus } = useDashboard();
  const made = isMade(order);

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-body-sm">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-mono text-caption text-text-muted">Nº {order.number}</span>
          <span className="text-text-muted">
            {order.recipientName} · {order.neighborhood}
          </span>
        </p>
        <ul className={made ? "text-text-muted line-through" : "font-semibold"}>
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.variant}`}>
              {item.quantity}× {item.name}
              {item.variant ? (
                <span className="font-normal text-text-muted"> · {item.variant}</span>
              ) : null}
            </li>
          ))}
        </ul>
        {order.cardMessage ? (
          <p className="rounded-md bg-surface-sunken px-3 py-2">
            <span className="text-text-muted">Cartão: </span>
            {order.cardMessage}
            {order.anonymous ? <span className="text-text-muted"> (sem assinatura)</span> : null}
          </p>
        ) : null}
      </div>
      {made ? (
        <span className="flex shrink-0 items-center gap-1 text-body-sm font-semibold text-success">
          <Check className="size-4" aria-hidden />
          Pronto
        </span>
      ) : order.status === "new" ? (
        <Button
          size="sm"
          variant="secondary"
          className="shrink-0"
          onClick={() => setOrderStatus(order.id, "in_production")}
        >
          Começar
        </Button>
      ) : (
        <Button size="sm" className="shrink-0" onClick={() => setOrderStatus(order.id, "ready")}>
          Marcar como pronto
        </Button>
      )}
    </li>
  );
}

export function ProductionScreen() {
  const { orders, today, delivery } = useDashboard();
  const [which, setWhich] = useState<"today" | "tomorrow">("today");
  const day = today ? (which === "today" ? today : shiftDay(today, 1)) : "";
  const ofDay = orders.filter((order) => order.deliveryDate === day);
  const toMake = ofDay.filter((order) => !isMade(order));

  // What to cut and assemble, summed across the day's open orders.
  const tally = new Map<string, number>();
  for (const order of toMake) {
    for (const item of order.items) {
      const key = item.variant ? `${item.name} · ${item.variant}` : item.name;
      tally.set(key, (tally.get(key) ?? 0) + item.quantity);
    }
  }

  const windows = [
    ...new Set([
      ...(delivery?.slots.map((slot) => slot.window) ?? []),
      ...ofDay.map((order) => order.deliveryWindow),
    ]),
  ];

  return (
    <Screen
      title="Produção"
      description={day ? formatLongDate(day) : undefined}
      actions={
        <div role="group" aria-label="Dia" className="flex gap-1">
          {(
            [
              ["today", "Hoje"],
              ["tomorrow", "Amanhã"],
            ] as const
          ).map(([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={which === value ? "secondary" : "ghost"}
              aria-pressed={which === value}
              onClick={() => setWhich(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      }
    >
      {ofDay.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="Nada para produzir neste dia"
          description="Quando houver entregas marcadas, elas aparecem aqui separadas por turno."
        />
      ) : (
        <>
          {tally.size > 0 ? (
            <Section title={`Falta fazer (${formatCount(toMake.length, "pedido", "pedidos")})`}>
              <ul className="flex flex-wrap gap-2">
                {[...tally].map(([name, quantity]) => (
                  <li
                    key={name}
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-body-sm"
                  >
                    <span className="font-semibold tabular-nums">{quantity}×</span> {name}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {windows.map((window) => {
            const inWindow = ofDay
              .filter((order) => order.deliveryWindow === window)
              .sort((a, b) => Number(isMade(a)) - Number(isMade(b)));
            if (inWindow.length === 0) return null;
            return (
              <Section
                key={window}
                title={`Entrega ${window} · ${inWindow.filter(isMade).length} de ${inWindow.length} prontos`}
              >
                <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                  {inWindow.map((order) => (
                    <ProductionRow key={order.id} order={order} />
                  ))}
                </ul>
              </Section>
            );
          })}
        </>
      )}
    </Screen>
  );
}
