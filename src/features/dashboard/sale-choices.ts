import type { OrderItem } from "@/data/schemas/order";
import type { Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";
import { bundleContents, bundleSummary } from "@/lib/bundles";

/** Something the shop can put on an order taken by hand. */
export type SaleChoice = { value: string; label: string; item: Omit<OrderItem, "quantity"> };

/** Every product on sale, one entry per size, then the add-ons. */
export function saleChoices(products: readonly Product[], addOns: readonly AddOn[]): SaleChoice[] {
  const all = [...products];
  const extras = [...addOns];
  const fromProducts = products
    .filter((product) => product.available)
    .flatMap((product): SaleChoice[] => {
      const contents = bundleContents(product, all, extras);
      if (product.sizes.length === 0) {
        return [
          {
            value: product.id,
            label: product.name,
            item: {
              productId: product.id,
              name: product.name,
              variant: contents ? bundleSummary(contents) : undefined,
              unitPrice: product.price,
            },
          },
        ];
      }
      return product.sizes.map((size) => ({
        value: `${product.id}|${size.id}`,
        label: product.sizes.length > 1 ? `${product.name} · ${size.label}` : product.name,
        item: {
          productId: product.id,
          name: product.name,
          variant: product.sizes.length > 1 ? size.label : undefined,
          unitPrice: product.price + size.priceDelta,
        },
      }));
    });
  const fromAddOns = addOns.map((addOn) => ({
    value: `addon|${addOn.id}`,
    label: `Adicional · ${addOn.name}`,
    item: { productId: addOn.id, name: addOn.name, variant: undefined, unitPrice: addOn.price },
  }));
  return [...fromProducts, ...fromAddOns];
}

/** Finds the entry for an item of a past order, to put it on a new one. */
export function choiceFor(choices: readonly SaleChoice[], item: OrderItem): SaleChoice | null {
  const same = choices.filter((choice) => choice.item.productId === item.productId);
  return same.find((choice) => choice.item.variant === item.variant) ?? same[0] ?? null;
}
