"use client";

import { useCallback } from "react";

import { orderStatusLabel, type Order, type OrderStatus } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { dismissToasts, toast } from "@/design-system/components/toast";

import { useDashboard } from "./dashboard-provider";
import { nextStepFor } from "./metrics";

/**
 * Moves an order to a step with one tap. Nothing is asked first: the
 * confirmation carries an undo for the few seconds it stays on screen.
 */
export function useMoveOrder() {
  const { setOrderStatus } = useDashboard();

  return useCallback(
    (order: Order, status: OrderStatus) => {
      const previous = order.status;
      if (previous === status) return;
      setOrderStatus(order.id, status);
      toast(
        `Pedido Nº ${order.number}: ${orderStatusLabel[status]}`,
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setOrderStatus(order.id, previous);
            dismissToasts();
          }}
        >
          Desfazer
        </Button>,
      );
    },
    [setOrderStatus],
  );
}

/** Moves an order to its next step. */
export function useAdvanceOrder() {
  const move = useMoveOrder();
  return useCallback(
    (order: Order) => {
      const next = nextStepFor(order);
      if (next) move(order, next);
    },
    [move],
  );
}
