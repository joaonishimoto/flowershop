import { listAccounts, listPlans } from "@/data/platform";
import { AccountsTable } from "@/features/admin/accounts-table";
import { AdminScreen } from "@/features/admin/admin-shell";
import { formatPrice } from "@/lib/format";

export default async function AdminStoresPage() {
  const [accounts, plans] = await Promise.all([listAccounts(), listPlans()]);

  const paying = accounts.filter((account) => account.status === "active");
  const monthlyRevenue = paying.reduce(
    (sum, account) => sum + (plans.find((plan) => plan.id === account.plan)?.price ?? 0),
    0,
  );
  const stats = [
    { label: "Lojas ativas", value: String(paying.length) },
    {
      label: "Em teste",
      value: String(accounts.filter((account) => account.status === "trial").length),
    },
    { label: "Receita mensal", value: formatPrice(monthlyRevenue) },
    {
      label: "Pedidos em 30 dias",
      value: String(accounts.reduce((sum, account) => sum + account.ordersLast30Days, 0)),
    },
  ];

  return (
    <AdminScreen title="Lojas">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-4"
          >
            <dt className="text-body-sm text-text-muted">{stat.label}</dt>
            <dd className="truncate text-title font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <AccountsTable accounts={accounts} plans={plans} />
    </AdminScreen>
  );
}
