"use client";

import { useCallback } from "react";

import { orderStatusLabel, type Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { dismissToasts, toast } from "@/design-system/components/toast";

import { useDashboard } from "./dashboard-provider";
import { nextStatus } from "./metrics";

/**
 * Moves an order to its next step with one tap. Nothing is asked first: the
 * confirmation carries an undo for the few seconds it stays on screen.
 */
export function useAdvanceOrder() {
  const { setOrderStatus } = useDashboard();

  return useCallback(
    (order: Order) => {
      const next = nextStatus(order.status);
      if (!next) return;
      const previous = order.status;
      setOrderStatus(order.id, next);
      toast(
        `Pedido Nº ${order.number}: ${orderStatusLabel[next]}`,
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
