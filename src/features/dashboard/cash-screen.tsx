"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Plus, Wallet } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { cashMethodLabel, cashMethods, type CashEntry } from "@/data/schemas/cash";
import { Button } from "@/design-system/components/button";
import { Dialog, DialogContent, DialogTrigger } from "@/design-system/components/dialog";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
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
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatPrice, formatTime, parsePrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { placedOn } from "./metrics";
import { Screen, Section } from "./screen";

const amount = z
  .string()
  .refine((value) => (parsePrice(value) ?? 0) > 0, "Informe o valor, como 50,00");

const entrySchema = z.object({
  kind: z.enum(["in", "out"]),
  description: z.string().trim().min(3, "Diga do que se trata"),
  amount,
  method: z.enum(cashMethods),
});
type EntryValues = z.infer<typeof entrySchema>;

function NewEntry({ storeId }: { storeId: string }) {
  const [open, setOpen] = useState(false);
  const addCashEntry = useDashboardStore((state) => state.addCashEntry);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EntryValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: { kind: "out", description: "", amount: "", method: "cash" },
  });

  const submit = handleSubmit((values) => {
    addCashEntry({
      storeId,
      kind: values.kind,
      description: values.description,
      amount: parsePrice(values.amount) ?? 0,
      method: values.method,
    });
    toast("Lançamento registrado");
    reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus aria-hidden />
          Novo lançamento
        </Button>
      </DialogTrigger>
      <DialogContent
        title="Novo lançamento"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="cash-entry-form">
              Registrar
            </Button>
          </>
        }
      >
        <form id="cash-entry-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Tipo">
              {(field) => (
                <Select {...field} {...register("kind")}>
                  <option value="out">Saída</option>
                  <option value="in">Entrada</option>
                </Select>
              )}
            </Field>
            <Field label="Forma">
              {(field) => (
                <Select {...field} {...register("method")}>
                  {cashMethods.map((method) => (
                    <option key={method} value={method}>
                      {cashMethodLabel[method]}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <Field label="Descrição" error={errors.description?.message}>
            {(field) => (
              <Input
                {...field}
                placeholder="Compra de flores no Ceasa"
                {...register("description")}
              />
            )}
          </Field>
          <Field label="Valor (R$)" error={errors.amount?.message}>
            {(field) => <Input {...field} inputMode="decimal" {...register("amount")} />}
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const openSchema = z.object({
  opening: z
    .string()
    .refine((value) => parsePrice(value) !== null, "Informe o valor em dinheiro, como 100,00"),
});

function OpenRegister({ storeId }: { storeId: string }) {
  const openRegister = useDashboardStore((state) => state.openRegister);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof openSchema>>({
    resolver: zodResolver(openSchema),
    defaultValues: { opening: "100,00" },
  });

  return (
    <EmptyState
      icon={Lock}
      title="O caixa está fechado"
      description="Abra o caixa informando quanto há em dinheiro na gaveta."
      action={
        <form
          noValidate
          onSubmit={handleSubmit((values) =>
            openRegister(storeId, parsePrice(values.opening) ?? 0),
          )}
          className="flex flex-col items-stretch gap-3 text-left"
        >
          <Field label="Dinheiro na gaveta (R$)" error={errors.opening?.message}>
            {(field) => <Input {...field} inputMode="decimal" {...register("opening")} />}
          </Field>
          <Button type="submit">Abrir o caixa</Button>
        </form>
      }
    />
  );
}

function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-4">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd
        className={cn(
          "truncate font-semibold tabular-nums",
          strong ? "text-title" : "text-heading",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export function CashScreen() {
  const { store, orders, today } = useDashboard();
  const register = useDashboardStore((state) => state.registers[store.id] ?? null);
  const manual = useDashboardStore((state) => state.cashEntries);
  const closeRegister = useDashboardStore((state) => state.closeRegister);
  const [closing, setClosing] = useState(false);

  // Paid orders placed today enter the register on their own.
  const fromOrders: CashEntry[] = orders
    .filter((order) => order.paid && order.createdAt && placedOn(order) === today)
    .map((order) => ({
      id: `order-${order.id}`,
      storeId: store.id,
      kind: "in",
      description: `Pedido nº ${order.number}`,
      amount: order.total,
      method: order.paymentMethod ?? "pix",
      createdAt: order.createdAt ?? "",
    }));
  const entries = [...manual.filter((entry) => entry.storeId === store.id), ...fromOrders].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt),
  );

  const sum = (kind: CashEntry["kind"]) =>
    entries
      .filter((entry) => entry.kind === kind)
      .reduce((total, entry) => total + entry.amount, 0);
  const opening = register?.openingAmount ?? 0;
  const balance = opening + sum("in") - sum("out");
  const byMethod = cashMethods.map((method) => ({
    method,
    total: entries
      .filter((entry) => entry.method === method)
      .reduce((total, entry) => total + (entry.kind === "in" ? entry.amount : -entry.amount), 0),
  }));

  return (
    <Screen
      title="Caixa"
      description={register ? `Aberto às ${formatTime(register.openedAt)}` : undefined}
      actions={
        register ? (
          <div className="flex gap-2">
            <Dialog open={closing} onOpenChange={setClosing}>
              <DialogTrigger asChild>
                <Button variant="secondary">Fechar o caixa</Button>
              </DialogTrigger>
              <DialogContent
                title="Fechar o caixa?"
                description="Confira os valores. Depois de fechar, os lançamentos de hoje saem desta tela."
                footer={
                  <>
                    <Button variant="ghost" onClick={() => setClosing(false)}>
                      Voltar
                    </Button>
                    <Button
                      onClick={() => {
                        closeRegister(store.id);
                        setClosing(false);
                        toast(`Caixa fechado com ${formatPrice(balance)}`);
                      }}
                    >
                      Fechar o caixa
                    </Button>
                  </>
                }
              >
                <dl className="flex flex-col gap-1.5 text-body-sm">
                  {[
                    ["Abertura", formatPrice(opening)],
                    ["Entradas", formatPrice(sum("in"))],
                    ["Saídas", `- ${formatPrice(sum("out"))}`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3">
                      <dt className="text-text-muted">{label}</dt>
                      <dd className="tabular-nums">{value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold">
                    <dt>Saldo</dt>
                    <dd className="tabular-nums">{formatPrice(balance)}</dd>
                  </div>
                </dl>
              </DialogContent>
            </Dialog>
            <NewEntry storeId={store.id} />
          </div>
        ) : undefined
      }
    >
      {register ? (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Total label="Saldo" value={formatPrice(balance)} strong />
            <Total label="Abertura" value={formatPrice(opening)} />
            <Total label="Entradas" value={formatPrice(sum("in"))} />
            <Total label="Saídas" value={formatPrice(sum("out"))} />
          </dl>

          <Section title="Por forma de pagamento">
            <ul className="grid gap-3 sm:grid-cols-3">
              {byMethod.map((item) => (
                <li
                  key={item.method}
                  className="flex justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-2.5 text-body-sm"
                >
                  <span className="text-text-muted">{cashMethodLabel[item.method]}</span>
                  <span className="font-semibold tabular-nums">{formatPrice(item.total)}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Lançamentos de hoje">
            {entries.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Nenhum lançamento hoje"
                description="As vendas pagas entram sozinhas. Registre aqui as saídas e as vendas no balcão."
              />
            ) : (
              <Table>
                <TableHead>
                  <tr>
                    <TableHeader>Hora</TableHeader>
                    <TableHeader>Descrição</TableHeader>
                    <TableHeader>Forma</TableHeader>
                    <TableHeader className="text-right">Valor</TableHeader>
                  </tr>
                </TableHead>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="text-text-muted tabular-nums">
                        {formatTime(entry.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">{entry.description}</TableCell>
                      <TableCell className="text-text-muted">
                        {cashMethodLabel[entry.method]}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right whitespace-nowrap tabular-nums",
                          entry.kind === "out" && "text-danger",
                        )}
                      >
                        {entry.kind === "out" ? "- " : ""}
                        {formatPrice(entry.amount)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Section>
        </>
      ) : (
        <OpenRegister storeId={store.id} />
      )}
    </Screen>
  );
}
