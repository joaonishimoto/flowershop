import type { Product } from "@/data/schemas/product";
import type { AddOn, Coupon } from "@/data/schemas/store-config";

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
    const words = [size?.label, ...chosen.map((addOn) => addOn.name)].filter(Boolean);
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
