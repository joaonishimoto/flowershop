"use client";

import { useState } from "react";

import {
  orderStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";

import { OrderCard } from "./order-card";

type StagesProps = { orders: Order[]; now: Date; onOpen: (order: Order) => void };

/**
 * The board for a phone: one step at a time, as a list that scrolls down.
 * It opens on the first step that has orders waiting.
 */
export function OrdersStages({ orders, now, onOpen }: StagesProps) {
  const inStep = (status: OrderStatus) => orders.filter((order) => order.status === status);
  const [chosen, setChosen] = useState<OrderStatus | null>(null);
  const firstBusy = orderStatuses.find((status) => inStep(status).length > 0) ?? "new";
  const step = chosen ?? firstBusy;

  return (
    <Tabs
      value={step}
      onValueChange={(value) => setChosen(orderStatuses.find((item) => item === value) ?? null)}
    >
      <TabsList aria-label="Etapa" className="-mx-4 scrollbar-none px-4">
        {orderStatuses.map((status) => (
          <TabsTrigger key={status} value={status}>
            {orderStatusLabel[status]}
            <span className="ml-1.5 font-normal tabular-nums">{inStep(status).length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {orderStatuses.map((status) => (
        <TabsContent key={status} value={status}>
          {inStep(status).length === 0 ? (
            <p className="rounded-lg border border-dashed border-border-strong px-4 py-8 text-center text-body-sm text-text-muted">
              Nenhum pedido nesta etapa.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {inStep(status).map((order) => (
                <OrderCard key={order.id} order={order} now={now} onOpen={onOpen} />
              ))}
            </ul>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
