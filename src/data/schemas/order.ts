import { z } from "zod";

/** Steps an order goes through, in order. */
export const orderStatuses = [
  "new",
  "in_production",
  "ready",
  "out_for_delivery",
  "delivered",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const orderStatusLabel: Record<OrderStatus, string> = {
  new: "Novo",
  in_production: "Em produção",
  ready: "Pronto",
  out_for_delivery: "Em rota",
  delivered: "Entregue",
};

/** How the customer pays on the storefront. */
export const paymentMethods = ["pix", "card"] as const;
/** At the counter the shop also takes cash. */
export const orderPaymentMethods = [...paymentMethods, "cash"] as const;
export type PaymentMethod = (typeof orderPaymentMethods)[number];

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  pix: "Pix",
  card: "Cartão",
  cash: "Dinheiro",
};

/** Where an order came from. Orders written down by the shop say how the customer asked. */
export const orderSources = ["storefront", "counter", "phone", "whatsapp"] as const;
export type OrderSource = (typeof orderSources)[number];

export const orderSourceLabel: Record<OrderSource, string> = {
  storefront: "Vitrine",
  counter: "Balcão",
  phone: "Telefone",
  whatsapp: "WhatsApp",
};

/** How the order reaches the customer. */
export const fulfillments = ["delivery", "pickup"] as const;
export type Fulfillment = (typeof fulfillments)[number];

export const deliverySlotSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** Human-readable window, such as "8h às 12h". */
  window: z.string().min(1),
  available: z.boolean(),
});
export type DeliverySlot = z.infer<typeof deliverySlotSchema>;

export const deliveryDaySchema = z.object({
  /** Calendar day, as YYYY-MM-DD. */
  date: z.iso.date(),
  available: z.boolean(),
});
export type DeliveryDay = z.infer<typeof deliveryDaySchema>;

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  name: z.string().min(1),
  /** Size and extras in words, such as "Grande · Caixa de bombons". */
  variant: z.string().optional(),
  quantity: z.number().int().positive(),
  /** Unit price in cents. */
  unitPrice: z.number().int().nonnegative(),
});
export type OrderItem = z.infer<typeof orderItemSchema>;

/** An order as shown on the dashboard. Mirrors the future `orders` table. */
export const orderSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  /** Sequential number shown to people. */
  number: z.number().int().positive(),
  status: z.enum(orderStatuses),
  buyerName: z.string().min(1),
  recipientName: z.string().min(1),
  neighborhood: z.string().min(1),
  deliveryDate: z.iso.date(),
  deliveryWindow: z.string().min(1),
  items: z.array(orderItemSchema).min(1),
  /** Total in cents. */
  total: z.number().int().nonnegative(),
  cardMessage: z.string().optional(),
  anonymous: z.boolean(),
  /* Filled in by the checkout. Optional so short summaries can omit them. */
  createdAt: z.iso.datetime().optional(),
  buyerPhone: z.string().optional(),
  recipientPhone: z.string().optional(),
  address: z.string().optional(),
  deliveryFee: z.number().int().nonnegative().optional(),
  discount: z.number().int().nonnegative().optional(),
  paymentMethod: z.enum(orderPaymentMethods).optional(),
  paid: z.boolean().optional(),
  /** Missing on older orders, which were all delivered. */
  fulfillment: z.enum(fulfillments).optional(),
  /** Missing on older orders, which all came from the storefront. */
  source: z.enum(orderSources).optional(),
  /** Who takes the order to the address. */
  courier: z.string().optional(),
  /** Who was at the door when it arrived. */
  receivedBy: z.string().optional(),
  /** Set when the order was called off. A cancelled order leaves every queue. */
  cancelled: z.object({ at: z.iso.datetime(), reason: z.string() }).optional(),
});
export type Order = z.infer<typeof orderSchema>;

/** Why an order is called off, as the shop picks it. */
export const cancelReasons = [
  "Cliente desistiu",
  "Pagamento não veio",
  "Faltou flor ou produto",
  "Fora da área de entrega",
  "Pedido repetido ou de teste",
  "Outro motivo",
] as const;

/** What the shop may correct on an order after it came in. */
export type OrderEdit = Partial<
  Pick<
    Order,
    | "recipientName"
    | "recipientPhone"
    | "address"
    | "neighborhood"
    | "deliveryDate"
    | "deliveryWindow"
    | "deliveryFee"
    | "fulfillment"
    | "cardMessage"
    | "anonymous"
    | "items"
    | "total"
    | "courier"
    | "receivedBy"
  >
>;
