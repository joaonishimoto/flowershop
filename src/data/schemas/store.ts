import { z } from "zod";

export const storePlans = ["essencial", "profissional", "completo"] as const;
export const storeStatuses = ["active", "trial", "suspended"] as const;

/** A flower shop on the platform. Mirrors the future `stores` table. */
export const storeSchema = z.object({
  id: z.string().min(1),
  /** Used in the address: /loja/[slug] today, a subdomain or own domain later. */
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: z.string(),
  /** "City, UF", as the shop is known: "São Paulo, SP". */
  city: z.string(),
  /** Where the shop is. Used for pickups and as the starting point on the delivery map. */
  address: z
    .object({
      /** Eight digits, no hyphen. */
      cep: z.string(),
      street: z.string(),
      number: z.string(),
      complement: z.string(),
      district: z.string(),
      city: z.string(),
      state: z.string(),
    })
    .optional(),
  /** The shop's own WhatsApp, with area code. Customers write to it from the storefront. */
  whatsapp: z.string().optional(),
  themeId: z.string().min(1),
  plan: z.enum(storePlans),
  status: z.enum(storeStatuses),
});

export type Store = z.infer<typeof storeSchema>;

export type StoreAddress = NonNullable<Store["address"]>;
