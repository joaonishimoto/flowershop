import type { Product } from "@/data/schemas/product";

export { inCategory } from "@/lib/categories";

/** Lowest and highest price of a product across its sizes, in cents. */
export function priceSpan(product: Product): [min: number, max: number] {
  const deltas = product.sizes.map((size) => size.priceDelta);
  return [product.price + Math.min(0, ...deltas), product.price + Math.max(0, ...deltas)];
}
