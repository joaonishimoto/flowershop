import { mockAddOns, mockDeliveryConfigs } from "@/data/mock/store-config";
import type { AddOn, DeliveryConfig } from "@/data/schemas/store-config";

export async function listAddOns(storeId: string): Promise<AddOn[]> {
  return mockAddOns.filter((addOn) => addOn.storeId === storeId);
}

export async function getDeliveryConfig(storeId: string): Promise<DeliveryConfig> {
  const config = mockDeliveryConfigs.find((item) => item.storeId === storeId);
  if (!config) throw new Error(`Store ${storeId} has no delivery settings`);
  return config;
}
