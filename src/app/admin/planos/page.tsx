import { Check } from "lucide-react";
import type { Metadata } from "next";

import { listAccounts, listPlans } from "@/data/platform";
import { AdminScreen } from "@/features/admin/admin-shell";
import { formatCount, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Planos" };

export default async function AdminPlansPage() {
  const [accounts, plans] = await Promise.all([listAccounts(), listPlans()]);

  return (
    <AdminScreen title="Planos" description="Valores de exemplo, por loja e por mês.">
      <ul className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => {
          const stores = accounts.filter(
            (account) => account.plan === plan.id && account.status !== "suspended",
          );
          return (
            <li
              key={plan.id}
              className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5"
            >
              <div className="flex flex-col gap-1">
                <h2 className="text-subheading font-semibold">{plan.name}</h2>
                <p className="text-body-sm text-text-muted">{plan.audience}</p>
              </div>
              <p className="text-title font-semibold tabular-nums">
                {formatPrice(plan.price)}
                <span className="text-body-sm font-normal text-text-muted"> por mês</span>
              </p>
              <ul className="flex flex-1 flex-col gap-2 text-body-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-text" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
              <p className="border-t border-border pt-3 text-body-sm text-text-muted">
                {formatCount(stores.length, "loja neste plano", "lojas neste plano")}
              </p>
            </li>
          );
        })}
      </ul>
    </AdminScreen>
  );
}
