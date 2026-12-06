import { z } from "zod";

/** A product in a store's catalogue. Mirrors the future `products` table. */
export const productSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  /** Price in cents. */
  price: z.number().int().nonnegative(),
  /** Price before a discount, in cents. */
  compareAtPrice: z.number().int().positive().optional(),
  image: z.object({ src: z.string(), alt: z.string() }).optional(),
  /** Short highlight shown on the card, such as "Dia das Mães". */
  tag: z.string().optional(),
  sameDayDelivery: z.boolean(),
  available: z.boolean(),
});

export type Product = z.infer<typeof productSchema>;
