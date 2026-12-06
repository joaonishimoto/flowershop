import { mockProducts } from "@/data/mock/products";
import type { Product } from "@/data/schemas/product";

/* Every query is scoped by store, exactly as the multi-store database will be. */

export async function listProducts(storeId: string): Promise<Product[]> {
  return mockProducts.filter((product) => product.storeId === storeId);
}

export async function getProduct(storeId: string, productId: string): Promise<Product | null> {
  return (
    mockProducts.find((product) => product.storeId === storeId && product.id === productId) ?? null
  );
}
