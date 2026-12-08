import type { Product } from "@/data/schemas/product";
import type { StorefrontCategory } from "@/data/schemas/storefront";

/** A product sits in the category it names, or else in the one that lists its type. */
export function inCategory(
  product: Pick<Product, "categoryId" | "type">,
  category: StorefrontCategory,
): boolean {
  if (product.categoryId) return product.categoryId === category.id;
  return product.type ? (category.types?.includes(product.type) ?? false) : false;
}

/** The first of the store's categories the product sits in, if any. */
export function categoryOf(
  product: Pick<Product, "categoryId" | "type">,
  categories: readonly StorefrontCategory[],
): StorefrontCategory | undefined {
  return categories.find((category) => inCategory(product, category));
}
