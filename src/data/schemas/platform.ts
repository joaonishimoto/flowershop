import { z } from "zod";

import { storePlans, storeStatuses } from "./store";

export type StorePlan = (typeof storePlans)[number];
export type StoreStatus = (typeof storeStatuses)[number];

export const storeStatusLabel: Record<StoreStatus, string> = {
  active: "Ativa",
  trial: "Em teste",
  suspended: "Suspensa",
};

/** A subscription plan of the platform. Mirrors the future `plans` table. */
export const planSchema = z.object({
  id: z.enum(storePlans),
  name: z.string().min(1),
  /** Who the plan is for, in one line. */
  audience: z.string().min(1),
  /** Monthly price in cents. */
  price: z.number().int().positive(),
  features: z.array(z.string().min(1)).min(1),
});
export type Plan = z.infer<typeof planSchema>;

/** A store as the platform team sees it: the subscription, not the catalogue. */
export const accountSchema = z.object({
  storeId: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  ownerName: z.string().min(1),
  plan: z.enum(storePlans),
  status: z.enum(storeStatuses),
  /** Day the store joined, as YYYY-MM-DD. */
  since: z.iso.date(),
  ordersLast30Days: z.number().int().nonnegative(),
  /** Set when the store has a storefront and dashboard to open in this demo. */
  slug: z.string().optional(),
});
export type Account = z.infer<typeof accountSchema>;
