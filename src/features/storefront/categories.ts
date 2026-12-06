import type { Product } from "@/data/schemas/product";
import type { StorefrontCategory } from "@/data/schemas/storefront";

/** A product sits in the category it names, or else in the one that lists its type. */
export function inCategory(product: Product, category: StorefrontCategory): boolean {
  return product.categoryId
    ? product.categoryId === category.id
    : (category.types?.includes(product.type) ?? false);
}

/** Lowest and highest price of a product across its sizes, in cents. */
export function priceSpan(product: Product): [min: number, max: number] {
  const deltas = product.sizes.map((size) => size.priceDelta);
  return [product.price + Math.min(0, ...deltas), product.price + Math.max(0, ...deltas)];
}
