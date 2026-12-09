"use client";

import { useState } from "react";

import {
  orderStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/components/tabs";

import { cn } from "@/lib/cn";

import { OrderCard } from "./order-card";
import { stepDot, stepTint } from "./step-colors";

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
            <span
              className={cn(
                "mr-1.5 inline-block size-(--c-kanban-dot-size) shrink-0 rounded-full",
                stepDot[status],
              )}
              aria-hidden
            />
            {orderStatusLabel[status]}
            <span className="ml-1.5 font-normal tabular-nums">{inStep(status).length}</span>
          </TabsTrigger>
        ))}
      </TabsList>
      {orderStatuses.map((status) => (
        <TabsContent key={status} value={status}>
          {inStep(status).length === 0 ? (
            <p
              className={cn(
                "rounded-lg px-4 py-8 text-center text-body-sm text-text-muted",
                stepTint[status],
              )}
            >
              Nenhum pedido nesta etapa.
            </p>
          ) : (
            <ul className={cn("flex flex-col gap-2 rounded-lg p-2", stepTint[status])}>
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
