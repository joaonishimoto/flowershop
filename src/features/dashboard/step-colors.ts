import type { OrderStatus } from "@/data/schemas/order";

/** A faint tint per step, behind its orders (tokens --c-kanban-tint-*). */
export const stepTint: Record<OrderStatus, string> = {
  new: "bg-(--c-kanban-tint-new)",
  in_production: "bg-(--c-kanban-tint-in_production)",
  ready: "bg-(--c-kanban-tint-ready)",
  out_for_delivery: "bg-(--c-kanban-tint-out_for_delivery)",
  delivered: "bg-(--c-kanban-tint-delivered)",
};

/** The step's own colour, as a small dot beside its name (tokens --c-kanban-dot-*). */
export const stepDot: Record<OrderStatus, string> = {
  new: "bg-(--c-kanban-dot-new)",
  in_production: "bg-(--c-kanban-dot-in_production)",
  ready: "bg-(--c-kanban-dot-ready)",
  out_for_delivery: "bg-(--c-kanban-dot-out_for_delivery)",
  delivered: "bg-(--c-kanban-dot-delivered)",
};
