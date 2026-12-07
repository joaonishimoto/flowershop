import { z } from "zod";

import { deliverySlotSchema } from "./order";

/** An extra the customer can add to any product, such as chocolates. */
export const addOnSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(1),
  /** Short name and detail for small suggestion cards: "Bombons artesanais", "Caixa com 9". */
  shortName: z.string().optional(),
  detail: z.string().optional(),
  image: z.object({ src: z.string(), alt: z.string() }).optional(),
  /** Price in cents. */
  price: z.number().int().nonnegative(),
});
export type AddOn = z.infer<typeof addOnSchema>;

export const neighborhoodSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Delivery fee in cents. */
  fee: z.number().int().nonnegative(),
  /** True for collecting at the shop: no address is needed. */
  pickup: z.boolean().optional(),
  /** The city this area is in, as "Belo Horizonte". Without it, the name alone is compared. */
  city: z.string().optional(),
  /** The districts the area covers. Empty means the rest of the city. */
  districts: z.array(z.string().min(1)).optional(),
});
export type Neighborhood = z.infer<typeof neighborhoodSchema>;

export const couponSchema = z.object({
  code: z.string().min(1),
  /** Discount over the products subtotal, from 1 to 100. */
  percent: z.number().int().min(1).max(100),
});
export type Coupon = z.infer<typeof couponSchema>;

/** A date that does not follow the usual week: closed, or with its own limit per window. */
export const specialDaySchema = z.object({
  date: z.iso.date(),
  closed: z.boolean(),
  slotLimit: z.number().int().positive().optional(),
});
export type SpecialDay = z.infer<typeof specialDaySchema>;

/** How a store delivers. Mirrors the future store settings. */
export const deliveryConfigSchema = z.object({
  storeId: z.string().min(1),
  /** Orders placed from this hour on (0 to 23) can no longer be delivered today. */
  sameDayCutoffHour: z.number().int().min(0).max(23),
  /** Days the store does not deliver: 0 is Sunday, 6 is Saturday. */
  closedWeekdays: z.array(z.number().int().min(0).max(6)),
  /** How many days ahead an order can be scheduled. */
  daysAhead: z.number().int().positive(),
  slots: z.array(deliverySlotSchema).min(1),
  neighborhoods: z.array(neighborhoodSchema).min(1),
  coupons: z.array(couponSchema),
  /** Most orders the shop takes in one delivery window of a day. Left out, there is no limit. */
  slotLimit: z.number().int().positive().optional(),
  /** Dates with their own rule, such as Mother's Day or a holiday. */
  specialDays: z.array(specialDaySchema).optional(),
  /** Free delivery from a products subtotal on, in the listed areas. */
  freeDelivery: z
    .object({
      /** Subtotal in cents from which delivery is free. */
      minSubtotal: z.number().int().positive(),
      neighborhoodIds: z.array(z.string().min(1)).min(1),
      /** Where it applies, in words: "na Zona Sul". */
      areaLabel: z.string(),
    })
    .optional(),
});
export type DeliveryConfig = z.infer<typeof deliveryConfigSchema>;
