import { orderStatusLabel, type OrderStatus } from "@/data/schemas/order";
import { Badge } from "@/design-system/components/badge";

const tone = {
  new: "accent",
  in_production: "warning",
  ready: "info",
  out_for_delivery: "brand",
  delivered: "neutral",
} as const satisfies Record<OrderStatus, string>;

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tone[status]}>{orderStatusLabel[status]}</Badge>;
}
