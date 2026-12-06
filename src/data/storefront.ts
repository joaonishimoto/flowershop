import { mockStorefrontContent } from "@/data/mock/storefront";
import type { StorefrontContent } from "@/data/schemas/storefront";

/** Texts, photos, contact and reviews a store shows on its storefront. */
export async function getStorefrontContent(storeId: string): Promise<StorefrontContent> {
  const content = mockStorefrontContent.find((item) => item.storeId === storeId);
  if (!content) throw new Error(`Store ${storeId} has no storefront content`);
  return content;
}
