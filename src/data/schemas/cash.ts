import { z } from "zod";

export const cashMethods = ["pix", "card", "cash"] as const;
export type CashMethod = (typeof cashMethods)[number];
export const cashMethodLabel: Record<CashMethod, string> = {
  pix: "Pix",
  card: "Cartão",
  cash: "Dinheiro",
};

/** Money coming into or leaving the register. Mirrors the future `cash_entries` table. */
export const cashEntrySchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  kind: z.enum(["in", "out"]),
  description: z.string().min(1),
  /** Always positive, in cents. `kind` says the direction. */
  amount: z.number().int().positive(),
  method: z.enum(cashMethods),
  createdAt: z.iso.datetime(),
});
export type CashEntry = z.infer<typeof cashEntrySchema>;
