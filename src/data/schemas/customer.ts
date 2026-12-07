import { z } from "zod";

/** A date worth remembering about a customer: the reason they come back. */
export const importantDateSchema = z.object({
  label: z.string().min(1),
  /** Month (1 to 12) and day, repeated every year. */
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
});
export type ImportantDate = z.infer<typeof importantDateSchema>;

/** A person who buys from a store. Mirrors the future `customers` table. */
export const customerSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  neighborhood: z.string().min(1),
  importantDates: z.array(importantDateSchema),
  /** What the shop wants to remember: tastes, allergies, how they like the card. */
  notes: z.string().optional(),
});
export type Customer = z.infer<typeof customerSchema>;
