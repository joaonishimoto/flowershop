import { z } from "zod";

export const productTypes = ["bouquet", "arrangement", "plant", "gift"] as const;
export type ProductType = (typeof productTypes)[number];
export const productTypeLabel: Record<ProductType, string> = {
  bouquet: "Buquês",
  arrangement: "Arranjos",
  plant: "Plantas",
  gift: "Cestas e presentes",
};

export const occasions = [
  "birthday",
  "love",
  "mother",
  "apology",
  "friendship",
  "thanks",
  "getwell",
  "newborn",
  "corporate",
  "sympathy",
] as const;
export type Occasion = (typeof occasions)[number];
export const occasionLabel: Record<Occasion, string> = {
  birthday: "Aniversário",
  love: "Amor",
  mother: "Para mãe",
  apology: "Desculpas",
  friendship: "Amizade",
  thanks: "Agradecer",
  getwell: "Melhoras",
  newborn: "Nascimento",
  corporate: "Empresa",
  sympathy: "Condolências",
};

/** The feel of a product, used to suggest gifts that match a person. */
export const productStyles = ["romantic", "colorful", "delicate", "lasting"] as const;
export type ProductStyle = (typeof productStyles)[number];
export const productStyleLabel: Record<ProductStyle, string> = {
  romantic: "romântico",
  colorful: "colorido e alegre",
  delicate: "delicado",
  lasting: "que dura mais",
};

export const productSizeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** What the size holds, such as "12 rosas". */
  detail: z.string().optional(),
  /** Added to the base price, in cents. */
  priceDelta: z.number().int().nonnegative(),
});
export type ProductSize = z.infer<typeof productSizeSchema>;

/** One thing inside a package: a product of the same store, or one of its extras. */
export const bundleItemSchema = z.object({
  source: z.enum(["product", "addOn"]),
  refId: z.string().min(1),
  /** Size of the product that goes in the package. Left out for extras and single-size products. */
  sizeId: z.string().nullable().optional(),
  quantity: z.number().int().positive(),
});
export type BundleItem = z.infer<typeof bundleItemSchema>;

/** A product in a store's catalogue. Mirrors the future `products` table. */
export const productSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  /**
   * Kind of product in the sample catalogues. Products made in the panel name a
   * category instead, so any kind of business can sort its own way.
   */
  type: z.enum(productTypes).optional(),
  /** The store's category. Left out, the product falls in the category of its type. */
  categoryId: z.string().optional(),
  /** Line above the name on the card, such as "Rosas" or "Kits". */
  kind: z.string().optional(),
  occasions: z.array(z.enum(occasions)),
  styles: z.array(z.enum(productStyles)).optional(),
  /** Base price in cents, for the smallest size. */
  price: z.number().int().nonnegative(),
  /** Price before a discount, in cents. */
  compareAtPrice: z.number().int().positive().optional(),
  /** Sizes on offer. Empty when the product has a single size. */
  sizes: z.array(productSizeSchema),
  /**
   * Makes the product a package of things the store already sells. The price
   * above is what the package costs; the sum of its items is worked out from
   * the catalogue, and the difference is the discount.
   */
  bundleItems: z.array(bundleItemSchema).optional(),
  image: z.object({ src: z.string(), alt: z.string() }).optional(),
  /** Short highlight shown on the card, such as "Dia das Mães". */
  tag: z.string().optional(),
  bestSeller: z.boolean(),
  /** Average review score, from 0 to 5, and how many reviews it comes from. */
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().nonnegative().optional(),
  /** Sorting weight for "recommended": higher shows first. */
  popularity: z.number().int().nonnegative().optional(),
  /** False for products that never take extras, such as funeral wreaths. */
  takesAddOns: z.boolean().optional(),
  sameDayDelivery: z.boolean(),
  available: z.boolean(),
  /** The day the product ran out, as YYYY-MM-DD. It is back on sale the day after. */
  soldOutOn: z.iso.date().optional(),
});

export type Product = z.infer<typeof productSchema>;

/** True when the product can be bought on a given day. */
export function isOnSale(product: Pick<Product, "available" | "soldOutOn">, today: string) {
  return product.available && product.soldOutOn !== today;
}
