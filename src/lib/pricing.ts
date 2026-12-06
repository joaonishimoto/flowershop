import type { Product } from "@/data/schemas/product";
import { bundleContents, bundleSummary } from "./bundles";

import type { AddOn, Coupon, DeliveryConfig, Neighborhood } from "@/data/schemas/store-config";

/** One line of the cart: a product, in a size, with extras. */
export type CartLine = {
  productId: string;
  sizeId: string | null;
  addOnIds: string[];
  quantity: number;
};

/** Identifies a line, so adding the same choice twice increases its quantity. */
export function lineKey(line: Pick<CartLine, "productId" | "sizeId" | "addOnIds">): string {
  return [line.productId, line.sizeId ?? "", ...[...line.addOnIds].sort()].join("|");
}

/** Unit price in cents of a product with the chosen size and extras. */
export function unitPrice(product: Product, sizeId: string | null, addOns: AddOn[]): number {
  const size = product.sizes.find((item) => item.id === sizeId);
  const extras = addOns.reduce((sum, addOn) => sum + addOn.price, 0);
  return product.price + (size?.priceDelta ?? 0) + extras;
}

export type PricedLine = CartLine & {
  key: string;
  product: Product;
  /** Size and extras in words, such as "Grande · Caixa de bombons". */
  variant: string | undefined;
  unitPrice: number;
  total: number;
};

/** Joins cart lines with the catalogue. Lines whose product no longer exists are dropped. */
export function priceLines(lines: CartLine[], products: Product[], addOns: AddOn[]): PricedLine[] {
  return lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    if (!product) return [];
    const chosen = addOns.filter((addOn) => line.addOnIds.includes(addOn.id));
    const size = product.sizes.find((item) => item.id === line.sizeId);
    const price = unitPrice(product, line.sizeId, chosen);
    const contents = bundleContents(product, products, addOns);
    const words = [
      // Whoever prepares the order needs to see what a package holds.
      contents ? bundleSummary(contents) : size?.label,
      ...chosen.map((addOn) => addOn.name),
    ].filter(Boolean);
    return [
      {
        ...line,
        key: lineKey(line),
        product,
        variant: words.length > 0 ? words.join(" · ") : undefined,
        unitPrice: price,
        total: price * line.quantity,
      },
    ];
  });
}

/**
 * Delivery fee in cents for an area, or null while no area is chosen.
 * It is waived when the store offers free delivery there and the products reach the minimum.
 */
export function deliveryFeeFor(
  subtotal: number,
  neighborhood: Neighborhood | null,
  freeDelivery: DeliveryConfig["freeDelivery"],
): number | null {
  if (!neighborhood) return null;
  const free =
    freeDelivery !== undefined &&
    freeDelivery.neighborhoodIds.includes(neighborhood.id) &&
    subtotal >= freeDelivery.minSubtotal;
  return free ? 0 : neighborhood.fee;
}

export type Totals = { subtotal: number; discount: number; deliveryFee: number; total: number };

/** The coupon applies to products only, never to the delivery fee. */
export function totals(
  lines: PricedLine[],
  deliveryFee: number | null,
  coupon: Coupon | null,
): Totals {
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const fee = deliveryFee ?? 0;
  return { subtotal, discount, deliveryFee: fee, total: subtotal - discount + fee };
}
