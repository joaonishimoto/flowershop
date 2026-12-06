import {
  addOnSchema,
  deliveryConfigSchema,
  type AddOn,
  type DeliveryConfig,
} from "@/data/schemas/store-config";

/** Sample extras and delivery rules. Values are illustrative. */
export const mockAddOns: readonly AddOn[] = [
  { id: "ama-add-1", storeId: "store_amaryllis", name: "Caixa de bombons belgas", price: 4500 },
  { id: "ama-add-2", storeId: "store_amaryllis", name: "Urso de pelúcia", price: 6900 },
  { id: "ama-add-3", storeId: "store_amaryllis", name: "Balão metalizado", price: 2500 },
  { id: "ama-add-4", storeId: "store_amaryllis", name: "Espumante brut", price: 8900 },
  {
    id: "aur-add-1",
    storeId: "store_jardim_aurora",
    name: "Brigadeiros (6 unidades)",
    price: 2400,
  },
  { id: "aur-add-2", storeId: "store_jardim_aurora", name: "Pelúcia pequena", price: 3900 },
  { id: "aur-add-3", storeId: "store_jardim_aurora", name: "Balão colorido", price: 1500 },
].map((addOn) => addOnSchema.parse(addOn));

export const mockDeliveryConfigs: readonly DeliveryConfig[] = [
  {
    storeId: "store_amaryllis",
    sameDayCutoffHour: 14,
    closedWeekdays: [0],
    daysAhead: 10,
    slots: [
      { id: "morning", label: "Manhã", window: "8h às 12h", available: true },
      { id: "afternoon", label: "Tarde", window: "13h às 18h", available: true },
      { id: "evening", label: "Noite", window: "18h às 21h", available: false },
    ],
    neighborhoods: [
      { id: "moema", name: "Moema", fee: 1200 },
      { id: "vila-mariana", name: "Vila Mariana", fee: 1500 },
      { id: "pinheiros", name: "Pinheiros", fee: 1800 },
      { id: "itaim-bibi", name: "Itaim Bibi", fee: 1500 },
      { id: "santana", name: "Santana", fee: 2800 },
    ],
    coupons: [{ code: "PRIMEIRA10", percent: 10 }],
  },
  {
    storeId: "store_jardim_aurora",
    sameDayCutoffHour: 17,
    closedWeekdays: [],
    daysAhead: 7,
    slots: [
      { id: "morning", label: "Manhã", window: "9h às 12h", available: true },
      { id: "afternoon", label: "Tarde", window: "13h às 17h", available: true },
      { id: "evening", label: "Noite", window: "18h às 20h", available: true },
    ],
    neighborhoods: [
      { id: "centro", name: "Centro", fee: 800 },
      { id: "batel", name: "Batel", fee: 1000 },
      { id: "agua-verde", name: "Água Verde", fee: 1000 },
      { id: "cabral", name: "Cabral", fee: 1400 },
    ],
    coupons: [{ code: "AURORA15", percent: 15 }],
  },
].map((config) => deliveryConfigSchema.parse(config));
