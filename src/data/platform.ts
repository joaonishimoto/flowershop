import { mockAccounts, mockPlans } from "@/data/mock/platform";
import type { Account, Plan } from "@/data/schemas/platform";

/* Data access for the platform team. Not scoped by store: this is the only
   place that sees every store at once. */

export async function listPlans(): Promise<readonly Plan[]> {
  return mockPlans;
}

export async function listAccounts(): Promise<readonly Account[]> {
  return mockAccounts;
}
