import type { DeliveryDay, DeliverySlot, Order, OrderItem } from "@/data/schemas/order";
import type { Product } from "@/data/schemas/product";

/* Illustrative content for the documentation pages only. */

const base: Pick<Product, "storeId" | "type" | "occasions" | "sizes" | "bestSeller"> = {
  storeId: "sample",
  type: "bouquet",
  occasions: [],
  sizes: [],
  bestSeller: false,
};

export const sampleProducts: Product[] = [
  {
    id: "p1",
    ...base,
    name: "Buquê Primavera",
    description: "Rosas, lisianthus e eucalipto.",
    price: 18900,
    tag: "Dia das Mães",
    sameDayDelivery: true,
    available: true,
  },
  {
    id: "p2",
    ...base,
    name: "Orquídea Phalaenopsis",
    description: "Duas hastes em vaso de cerâmica.",
    price: 14900,
    compareAtPrice: 17900,
    sameDayDelivery: true,
    available: true,
  },
  {
    id: "p3",
    ...base,
    name: "Caixa de Girassóis",
    description: "Seis girassóis em caixa presente.",
    price: 12900,
    sameDayDelivery: false,
    available: true,
  },
  {
    id: "p4",
    ...base,
    name: "Arranjo Amaryllis",
    description: "Amarílis vermelhas com folhagens.",
    price: 22900,
    sameDayDelivery: true,
    available: false,
  },
];

export const sampleDays: DeliveryDay[] = [
  { date: "2027-05-05", available: false },
  { date: "2027-05-06", available: true },
  { date: "2027-05-07", available: true },
  { date: "2027-05-08", available: true },
  { date: "2027-05-09", available: true },
  { date: "2027-05-10", available: true },
  { date: "2027-05-11", available: true },
];

export const sampleSlots: DeliverySlot[] = [
  { id: "morning", label: "Manhã", window: "8h às 12h", available: true },
  { id: "afternoon", label: "Tarde", window: "13h às 18h", available: true },
  { id: "evening", label: "Noite", window: "18h às 21h", available: false },
];

export const sampleItems: OrderItem[] = [
  { productId: "p1", name: "Buquê Primavera", variant: "Grande", quantity: 1, unitPrice: 18900 },
  { productId: "a1", name: "Caixa de bombons", quantity: 2, unitPrice: 3500 },
];

export const sampleOrders: Order[] = [
  {
    id: "o1",
    storeId: "sample",
    number: 1042,
    status: "new",
    buyerName: "Ana Martins",
    recipientName: "Helena Martins",
    neighborhood: "Moema",
    deliveryDate: "2027-05-09",
    deliveryWindow: "8h às 12h",
    items: sampleItems,
    total: 27400,
    cardMessage: "Com todo o meu amor.",
    anonymous: false,
  },
  {
    id: "o2",
    storeId: "sample",
    number: 1041,
    status: "in_production",
    buyerName: "Rafael Souza",
    recipientName: "Júlia Prado",
    neighborhood: "Pinheiros",
    deliveryDate: "2027-05-09",
    deliveryWindow: "13h às 18h",
    items: [
      {
        productId: "p2",
        name: "Orquídea Phalaenopsis",
        variant: "Vaso de cerâmica",
        quantity: 1,
        unitPrice: 14900,
      },
    ],
    total: 15900,
    anonymous: true,
  },
];
