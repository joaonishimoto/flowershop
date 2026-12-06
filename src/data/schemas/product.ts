import { z } from "zod";

export const productTypes = ["bouquet", "arrangement", "plant", "gift"] as const;
export type ProductType = (typeof productTypes)[number];
export const productTypeLabel: Record<ProductType, string> = {
  bouquet: "Buquês",
  arrangement: "Arranjos",
  plant: "Plantas",
  gift: "Cestas e presentes",
};

export const occasions = ["love", "birthday", "thanks", "newborn", "sympathy"] as const;
export type Occasion = (typeof occasions)[number];
export const occasionLabel: Record<Occasion, string> = {
  love: "Amor",
  birthday: "Aniversário",
  thanks: "Agradecimento",
  newborn: "Nascimento",
  sympathy: "Condolências",
};

export const productSizeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** Added to the base price, in cents. */
  priceDelta: z.number().int().nonnegative(),
});
export type ProductSize = z.infer<typeof productSizeSchema>;

/** A product in a store's catalogue. Mirrors the future `products` table. */
export const productSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  type: z.enum(productTypes),
  occasions: z.array(z.enum(occasions)),
  /** Base price in cents, for the smallest size. */
  price: z.number().int().nonnegative(),
  /** Price before a discount, in cents. */
  compareAtPrice: z.number().int().positive().optional(),
  /** Sizes on offer. Empty when the product has a single size. */
  sizes: z.array(productSizeSchema),
  image: z.object({ src: z.string(), alt: z.string() }).optional(),
  /** Short highlight shown on the card, such as "Dia das Mães". */
  tag: z.string().optional(),
  bestSeller: z.boolean(),
  sameDayDelivery: z.boolean(),
  available: z.boolean(),
});

export type Product = z.infer<typeof productSchema>;
