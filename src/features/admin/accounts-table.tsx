"use client";

import { LogIn, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  storeStatusLabel,
  type Account,
  type Plan,
  type StoreStatus,
} from "@/data/schemas/platform";
import { storeStatuses } from "@/data/schemas/store";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Input } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { useDashboardStore } from "@/features/dashboard/dashboard-store";
import { formatDayMonth } from "@/lib/format";
import { routes } from "@/lib/routes";

const statusTone = {
  active: "success",
  trial: "info",
  suspended: "danger",
} as const satisfies Record<StoreStatus, string>;

type AccountsTableProps = { accounts: readonly Account[]; plans: readonly Plan[] };

export function AccountsTable({ accounts, plans }: AccountsTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const planOf = (account: Account) => plans.find((plan) => plan.id === account.plan);
  const found = accounts.filter(
    (account) =>
      (status === "all" || account.status === status) &&
      `${account.name} ${account.city} ${account.ownerName}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  /* Opens the store's dashboard as the platform team. With a backend this
     becomes a supervised session, recorded in an audit log. */
  const enter = async (account: Account) => {
    await useDashboardStore.persist.rehydrate();
    useDashboardStore.getState().setStoreId(account.storeId);
    router.push(routes.dashboard);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Loja, cidade ou responsável"
          aria-label="Buscar lojas"
          className="sm:max-w-72"
        />
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filtrar por situação"
          className="sm:max-w-56"
        >
          <option value="all">Todas as situações</option>
          {storeStatuses.map((item) => (
            <option key={item} value={item}>
              {storeStatusLabel[item]}
            </option>
          ))}
        </Select>
      </div>
      {found.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Nenhuma loja encontrada"
          description="Mude a busca ou o filtro de situação."
        />
      ) : (
        <Table>
          <TableHead>
            <tr>
              <TableHeader>Loja</TableHeader>
              <TableHeader>Responsável</TableHeader>
              <TableHeader>Plano</TableHeader>
              <TableHeader>Situação</TableHeader>
              <TableHeader>Cliente desde</TableHeader>
              <TableHeader className="text-right">Pedidos em 30 dias</TableHeader>
              <TableHeader>
                <span className="sr-only">Ações</span>
              </TableHeader>
            </tr>
          </TableHead>
          <TableBody>
            {found.map((account) => (
              <TableRow key={account.storeId}>
                <TableCell className="whitespace-nowrap">
                  <span className="font-semibold">{account.name}</span>
                  <span className="text-text-muted"> · {account.city}</span>
                </TableCell>
                <TableCell className="whitespace-nowrap text-text-muted">
                  {account.ownerName}
                </TableCell>
                <TableCell className="whitespace-nowrap">{planOf(account)?.name}</TableCell>
                <TableCell>
                  <Badge tone={statusTone[account.status]}>
                    {storeStatusLabel[account.status]}
                  </Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap text-text-muted tabular-nums">
                  {formatDayMonth(account.since)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {account.ordersLast30Days}
                </TableCell>
                <TableCell className="text-right">
                  {account.slug ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => void enter(account)}
                      aria-label={`Entrar como ${account.name}`}
                    >
                      <LogIn aria-hidden />
                      Entrar
                    </Button>
                  ) : null}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <p className="text-body-sm text-text-muted">
        Nesta demonstração, só as duas primeiras lojas têm vitrine e painel para abrir.
      </p>
    </div>
  );
}
