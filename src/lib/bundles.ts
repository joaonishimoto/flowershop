import type { BundleItem, Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";

/** One item of a package, joined with the catalogue. */
export type BundleLine = {
  key: string;
  name: string;
  /** Size and what it holds, such as "M · 18 rosas". */
  detail: string | undefined;
  image: { src: string; alt: string } | undefined;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type BundleContents = {
  lines: BundleLine[];
  /** What the items cost when bought one by one, in cents. */
  sum: number;
  /** How much cheaper the package is than the sum. Never negative. */
  saving: number;
  /** The saving as a share of the sum, from 0 to 100. */
  savingPercent: number;
};

function toLine(item: BundleItem, products: Product[], addOns: AddOn[]): BundleLine | null {
  const key = `${item.source}:${item.refId}:${item.sizeId ?? ""}`;
  if (item.source === "addOn") {
    const addOn = addOns.find((entry) => entry.id === item.refId);
    if (!addOn) return null;
    return {
      key,
      name: addOn.shortName ?? addOn.name,
      detail: addOn.detail,
      image: addOn.image,
      quantity: item.quantity,
      unitPrice: addOn.price,
      total: addOn.price * item.quantity,
    };
  }
  const product = products.find((entry) => entry.id === item.refId);
  // A package never holds another package.
  if (!product || product.bundleItems) return null;
  const size = product.sizes.find((entry) => entry.id === item.sizeId) ?? product.sizes[0];
  const unitPrice = product.price + (size?.priceDelta ?? 0);
  const words =
    product.sizes.length > 1 ? [size?.label, size?.detail] : [size?.detail ?? undefined];
  return {
    key,
    name: product.name,
    detail: words.filter(Boolean).join(" · ") || undefined,
    image: product.image,
    quantity: item.quantity,
    unitPrice,
    total: unitPrice * item.quantity,
  };
}

/**
 * What a package holds and how its price compares with buying each item.
 * Null for a product that is not a package. Items the store no longer sells
 * are left out.
 */
export function bundleContents(
  product: Pick<Product, "price" | "bundleItems">,
  products: Product[],
  addOns: AddOn[],
): BundleContents | null {
  if (!product.bundleItems) return null;
  const lines = product.bundleItems.flatMap((item) => toLine(item, products, addOns) ?? []);
  const sum = lines.reduce((total, line) => total + line.total, 0);
  const saving = Math.max(0, sum - product.price);
  return { lines, sum, saving, savingPercent: sum > 0 ? Math.round((saving / sum) * 100) : 0 };
}

/** The package's items in a few words: "Buquê Rosé + Bombons artesanais". */
export function bundleSummary(contents: BundleContents): string {
  return contents.lines
    .map((line) => (line.quantity > 1 ? `${line.quantity}× ${line.name}` : line.name))
    .join(" + ");
}

/**
 * Gives every package the price to compare with: the sum of its items. A
 * package that costs the same as its items, or more, shows no comparison.
 */
export function withBundlePrices(products: Product[], addOns: AddOn[]): Product[] {
  return products.map((product) => {
    const contents = bundleContents(product, products, addOns);
    if (!contents) return product;
    return { ...product, compareAtPrice: contents.saving > 0 ? contents.sum : undefined };
  });
}

/** Something the store owner can put in a package. */
export type BundleChoice = { value: string; label: string; price: number };

export function bundleChoiceValue(item: Omit<BundleItem, "quantity">): string {
  return [item.source, item.refId, item.sizeId ?? ""].join("|");
}

export function parseBundleChoice(value: string, quantity: number): BundleItem | null {
  const [source, refId, sizeId] = value.split("|");
  if ((source !== "product" && source !== "addOn") || !refId) return null;
  return { source, refId, ...(sizeId ? { sizeId } : {}), quantity };
}

/**
 * Everything that can go in a package: each size of each product, then the
 * add-ons. Packages and the product being edited are left out.
 */
export function bundleChoices(
  products: Product[],
  addOns: AddOn[],
  selfId?: string,
): BundleChoice[] {
  const fromProducts = products
    .filter((product) => !product.bundleItems && product.id !== selfId)
    .flatMap((product): BundleChoice[] =>
      product.sizes.length > 0
        ? product.sizes.map((size) => ({
            value: bundleChoiceValue({ source: "product", refId: product.id, sizeId: size.id }),
            label: product.sizes.length > 1 ? `${product.name} · ${size.label}` : product.name,
            price: product.price + size.priceDelta,
          }))
        : [
            {
              value: bundleChoiceValue({ source: "product", refId: product.id }),
              label: product.name,
              price: product.price,
            },
          ],
    );
  const fromAddOns = addOns.map((addOn) => ({
    value: bundleChoiceValue({ source: "addOn", refId: addOn.id }),
    label: `Adicional · ${addOn.name}`,
    price: addOn.price,
  }));
  return [...fromProducts, ...fromAddOns];
}
