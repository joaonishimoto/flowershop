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
  city: z.string(),
  /** The shop's own WhatsApp, with area code. Customers write to it from the storefront. */
  whatsapp: z.string().optional(),
  themeId: z.string().min(1),
  plan: z.enum(storePlans),
  status: z.enum(storeStatuses),
});

export type Store = z.infer<typeof storeSchema>;
