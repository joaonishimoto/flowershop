"use client";

import { Check, Store, Truck } from "lucide-react";
import { useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { formatCount, formatLongDate } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { DayToggle, type WhichDay } from "./day-toggle";
import { shiftDay } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { Screen, Section } from "./screen";
import { StatusBadge } from "./status-badge";

const isPickup = (order: Order) => order.fulfillment === "pickup";

function DeliveryRow({ order }: { order: Order }) {
  const advance = useAdvanceOrder();
  const pickup = isPickup(order);
  const Icon = pickup ? Store : Truck;

  return (
    <li className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-3 text-body-sm">
        <Icon className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden />
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="font-semibold">
            {order.recipientName}
            <span className="font-mono text-caption font-normal text-text-muted">
              {" "}
              Nº {order.number}
            </span>
          </p>
          <p className="text-text-muted">
            {pickup
              ? "Retira na loja"
              : [order.address, order.neighborhood].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {order.status === "ready" ? (
          <Button size="sm" className="flex-1" onClick={() => advance(order)}>
            {pickup ? "Entregar ao cliente" : "Saiu para entrega"}
          </Button>
        ) : order.status === "out_for_delivery" ? (
          <Button size="sm" className="flex-1" onClick={() => advance(order)}>
            Marcar como entregue
          </Button>
        ) : order.status === "delivered" ? (
          <span className="flex items-center gap-1 text-body-sm font-semibold text-success">
            <Check className="size-4" aria-hidden />
            Entregue
          </span>
        ) : (
          <StatusBadge status={order.status} />
        )}
      </div>
    </li>
  );
}

/** What leaves the shop on a day, by delivery window. */
export function DeliveriesScreen() {
  const { orders, today, delivery } = useDashboard();
  const [which, setWhich] = useState<WhichDay>("today");
  const day = today ? (which === "today" ? today : shiftDay(today, 1)) : "";
  const ofDay = orders.filter((order) => order.deliveryDate === day);
  const windows = [
    ...new Set([
      ...(delivery?.slots.map((slot) => slot.window) ?? []),
      ...ofDay.map((order) => order.deliveryWindow),
    ]),
  ];
  const rank = (order: Order) => (order.status === "delivered" ? 1 : 0);

  return (
    <Screen
      title="Entregas"
      description={day ? formatLongDate(day) : undefined}
      actions={<DayToggle value={which} onChange={setWhich} />}
    >
      {ofDay.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="Nenhuma entrega neste dia"
          description="As entregas e retiradas marcadas aparecem aqui, separadas por horário."
        />
      ) : (
        windows.map((window) => {
          const inWindow = ofDay
            .filter((order) => order.deliveryWindow === window)
            .sort((a, b) => rank(a) - rank(b) || a.number - b.number);
          if (inWindow.length === 0) return null;
          const done = inWindow.filter((order) => order.status === "delivered").length;
          return (
            <Section
              key={window}
              title={`${window} · ${formatCount(inWindow.length, "pedido", "pedidos")} · ${done} ${done === 1 ? "entregue" : "entregues"}`}
            >
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {inWindow.map((order) => (
                  <DeliveryRow key={order.id} order={order} />
                ))}
              </ul>
            </Section>
          );
        })
      )}
    </Screen>
  );
}
