"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Check,
  CreditCard,
  Download,
  History,
  Lock,
  LockOpen,
  QrCode,
  Trash2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { cashMethodLabel, cashMethods, type CashEntry, type CashMethod } from "@/data/schemas/cash";
import { Badge } from "@/design-system/components/badge";
import { Button } from "@/design-system/components/button";
import { SegmentBar, SliceLegend, StatTile } from "@/design-system/components/chart";
import { Chip } from "@/design-system/components/chip";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Kbd } from "@/design-system/components/kbd";
import { MoneyInput } from "@/design-system/components/money-input";
import { Segmented } from "@/design-system/components/segmented";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/design-system/components/table";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import {
  formatCount,
  formatDayMonth,
  formatPrice,
  formatPriceInput,
  formatPriceShort,
  formatTime,
  parsePrice,
} from "@/lib/format";
import { routes } from "@/lib/routes";
import { toIsoDay } from "@/lib/delivery-days";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore, type Closing } from "./dashboard-store";
import { cashTotals, entriesCsv, isOrderEntry, orderEntries, unpaidOrders } from "./finance";
import { Screen, Section } from "./screen";

/** What goes in and out of a flower shop's register most days, one tap away. */
type Preset = {
  label: string;
  kind: CashEntry["kind"];
  method: CashMethod;
  /** Left out, the shop writes what it was. */
  description?: string;
};
const otherIn: Preset = { label: "Entrada", kind: "in", method: "cash" };
const otherOut: Preset = { label: "Saída", kind: "out", method: "cash" };
const presets: Preset[] = [
  { label: "Venda no balcão", kind: "in", method: "pix", description: "Venda no balcão" },
  { label: "Compra de flores", kind: "out", method: "cash", description: "Compra de flores" },
  { label: "Entregador", kind: "out", method: "cash", description: "Entregador" },
  { label: "Embalagens", kind: "out", method: "cash", description: "Embalagens" },
];

const methodIcon: Record<CashMethod, ReactNode> = {
  pix: <QrCode />,
  card: <CreditCard />,
  cash: <Banknote />,
};
const methodOptions = cashMethods.map((method) => ({
  value: method,
  label: cashMethodLabel[method],
  icon: methodIcon[method],
}));
const methodColor = { pix: "chart-1", card: "chart-2", cash: "chart-3" } as const;
/** Round values a florist types most, one tap away (in cents). */
const quickAmounts: Record<CashEntry["kind"], number[]> = {
  in: [5000, 10000, 15000, 20000],
  out: [2000, 5000, 10000, 20000],
};

function download(name: string, csv: string) {
  // The mark at the start tells spreadsheet programs the accents are UTF-8.
  const file = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

type QuickEntryProps = { storeId: string; preset: Preset; onDone: () => void };

/** Only what changes each time is asked: the amount and how it was paid. */
function QuickEntry({ storeId, preset, onDone }: QuickEntryProps) {
  const addCashEntry = useDashboardStore((state) => state.addCashEntry);
  const removeCashEntry = useDashboardStore((state) => state.removeCashEntry);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState(preset.description ?? "");
  const [method, setMethod] = useState<CashMethod>(preset.method);
  const [tried, setTried] = useState(false);

  const value = parsePrice(amount);
  const amountError =
    tried && !(value !== null && value > 0) ? "Informe o valor, como 50,00" : undefined;
  const descriptionError =
    tried && description.trim().length < 3 ? "Diga do que se trata" : undefined;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (value === null || value <= 0 || description.trim().length < 3) return;
    const id = addCashEntry({
      storeId,
      kind: preset.kind,
      description: description.trim(),
      amount: value,
      method,
    });
    toast(
      `${preset.kind === "in" ? "Entrada" : "Saída"} de ${formatPrice(value)} registrada`,
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          removeCashEntry(id);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
    onDone();
  };

  const incoming = preset.kind === "in";

  return (
    <DialogContent
      title={preset.description ? preset.label : incoming ? "Nova entrada" : "Nova saída"}
      description={incoming ? "Dinheiro que entrou no caixa." : "Dinheiro que saiu do caixa."}
      icon={incoming ? <ArrowDownLeft /> : <ArrowUpRight />}
      tone={incoming ? "brand" : "danger"}
      footerNote={
        <span className="flex items-center gap-1.5 max-sm:hidden">
          <Kbd>↵</Kbd> registra
        </span>
      }
      footer={
        <>
          <Button variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit" form="cash-entry-form" variant={incoming ? "primary" : "danger"}>
            {value !== null && value > 0 ? `Registrar ${formatPrice(value)}` : "Registrar"}
          </Button>
        </>
      }
    >
      <form
        id="cash-entry-form"
        onSubmit={submit}
        noValidate
        className={cn("flex flex-col gap-4", !incoming && "tone-danger")}
      >
        <Field label="Valor" error={amountError}>
          {(field) => (
            <MoneyInput
              {...field}
              autoFocus
              placeholder="0,00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          )}
        </Field>
        <div role="group" aria-label="Valores rápidos" className="-mt-1 flex flex-wrap gap-2">
          {quickAmounts[preset.kind].map((cents) => (
            <Chip
              key={cents}
              pressed={value === cents}
              onClick={() => setAmount(formatPriceInput(cents))}
            >
              {formatPriceShort(cents)}
            </Chip>
          ))}
        </div>
        <ChoiceCards
          label="Forma"
          value={method}
          onChange={setMethod}
          options={methodOptions}
          className="max-sm:grid-flow-row"
        />
        {preset.description ? null : (
          <Field label="O que foi" error={descriptionError}>
            {(field) => (
              <Input
                placeholder={incoming ? "Venda de arranjo avulso" : "Compra de fitas"}
                {...field}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            )}
          </Field>
        )}
      </form>
    </DialogContent>
  );
}

/** How the count compares with what the drawer should hold. */
function differenceText(difference: number): string {
  if (difference === 0) return "Bateu certinho";
  return difference > 0
    ? `Sobram ${formatPrice(difference)}`
    : `Faltam ${formatPrice(-difference)}`;
}

type CloseProps = {
  expectedCash: number;
  rows: [label: string, value: string][];
  onClose: (countedCash: number) => void;
  onCancel: () => void;
};

/** Closing cannot be undone, so it is the one place that asks before acting. */
function CloseRegister({ expectedCash, rows, onClose, onCancel }: CloseProps) {
  const [counted, setCounted] = useState("");
  const [tried, setTried] = useState(false);
  const value = parsePrice(counted);
  const difference = value === null ? null : value - expectedCash;

  return (
    <DialogContent
      title="Fechar o caixa"
      description="Conte o dinheiro da gaveta e compare com o esperado. O dia fecha e vai para o histórico."
      icon={<Lock />}
      tone="warning"
      footerNote="Não dá para desfazer."
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Voltar
          </Button>
          <Button type="submit" form="close-register-form">
            Fechar o caixa
          </Button>
        </>
      }
    >
      <form
        id="close-register-form"
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (value !== null) onClose(value);
        }}
      >
        <dl className="flex flex-col gap-1.5 rounded-md border border-dashed border-border-strong bg-surface p-4 text-body-sm">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-text-muted">{label}</dt>
              <dd className="tabular-nums">{amount}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold">
            <dt>Dinheiro esperado na gaveta</dt>
            <dd className="tabular-nums">{formatPrice(expectedCash)}</dd>
          </div>
        </dl>
        <Field
          label="Dinheiro contado"
          error={tried && value === null ? "Informe quanto há na gaveta, como 250,00" : undefined}
        >
          {(field) => (
            <MoneyInput
              {...field}
              autoFocus
              placeholder="0,00"
              value={counted}
              onChange={(event) => setCounted(event.target.value)}
            />
          )}
        </Field>
        <p
          aria-live="polite"
          className={cn(
            "rounded-md px-3 py-2 text-body-sm font-semibold",
            difference === null
              ? "bg-surface-sunken text-text-muted"
              : difference === 0
                ? "bg-success-subtle text-success"
                : "bg-danger-subtle text-danger",
          )}
        >
          {difference === null ? "A diferença aparece aqui." : differenceText(difference)}
        </p>
      </form>
    </DialogContent>
  );
}

/** Closed: one question, how much is in the drawer, with last night's count one tap away. */
function OpenRegister({ storeId, lastCount }: { storeId: string; lastCount: number | null }) {
  const openRegister = useDashboardStore((state) => state.openRegister);
  const [opening, setOpening] = useState(lastCount === null ? "" : formatPriceInput(lastCount));
  const [tried, setTried] = useState(false);
  const value = parsePrice(opening);
  const suggestions = [...new Set([lastCount, 5000, 10000, 20000].filter((c) => c !== null))];

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (value === null) return;
        openRegister(storeId, value);
        toast(`Caixa aberto com ${formatPrice(value)} na gaveta`);
      }}
      className="relative flex flex-col gap-5 overflow-hidden rounded-lg border border-border bg-surface p-(--c-card-padding) sm:flex-row sm:items-end"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-money-in" />
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-(--c-money-mark-size) shrink-0 items-center justify-center rounded-full bg-money-in-subtle text-money-in">
            <LockOpen className="size-4" aria-hidden />
          </span>
          <div className="flex flex-col">
            <h2 className="text-subheading font-semibold">Abrir o caixa</h2>
            <p className="text-body-sm text-text-muted">
              Quanto há em dinheiro na gaveta? As vendas pagas do dia entram sozinhas.
            </p>
          </div>
        </div>
        <Field
          label="Dinheiro na gaveta"
          error={tried && value === null ? "Informe o valor em dinheiro, como 100,00" : undefined}
        >
          {(field) => (
            <MoneyInput
              {...field}
              placeholder="100,00"
              value={opening}
              onChange={(event) => setOpening(event.target.value)}
            />
          )}
        </Field>
        <div role="group" aria-label="Valores rápidos" className="-mt-1 flex flex-wrap gap-2">
          {suggestions.map((cents) => (
            <Chip
              key={cents}
              pressed={value === cents}
              onClick={() => setOpening(formatPriceInput(cents))}
            >
              {cents === lastCount
                ? `${formatPriceShort(cents)} do último fechamento`
                : formatPriceShort(cents)}
            </Chip>
          ))}
        </div>
      </div>
      <Button type="submit" size="lg">
        <LockOpen aria-hidden />
        Abrir o caixa
      </Button>
    </form>
  );
}

/** Every day closed, newest first, with the count against what was expected. */
function ClosingHistory({ closings }: { closings: Closing[] }) {
  if (closings.length === 0) return null;
  return (
    <Section title="Fechamentos">
      <Table aria-label="Fechamentos do caixa">
        <TableHead>
          <TableRow>
            <TableHeader>Dia</TableHeader>
            <TableHeader className="text-right max-sm:hidden">Entradas</TableHeader>
            <TableHeader className="text-right max-sm:hidden">Saídas</TableHeader>
            <TableHeader className="text-right">Contado</TableHeader>
            <TableHeader className="text-right">Diferença</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          {closings.map((closing) => {
            const difference = closing.countedCash - closing.expectedCash;
            return (
              <TableRow key={closing.closedAt}>
                <TableCell>
                  <span className="flex flex-col">
                    <span>{formatDayMonth(toIsoDay(new Date(closing.closedAt)))}</span>
                    <span className="text-caption text-text-muted tabular-nums">
                      {closing.openedAt ? `${formatTime(closing.openedAt)} – ` : "até "}
                      {formatTime(closing.closedAt)}
                    </span>
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums max-sm:hidden">
                  {closing.totalIn === undefined ? "—" : formatPrice(closing.totalIn)}
                </TableCell>
                <TableCell className="text-right tabular-nums max-sm:hidden">
                  {closing.totalOut === undefined ? "—" : formatPrice(closing.totalOut)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPrice(closing.countedCash)}
                </TableCell>
                <TableCell className="text-right">
                  <Badge tone={difference === 0 ? "success" : "danger"}>
                    {difference === 0
                      ? "Bateu"
                      : `${difference > 0 ? "+" : "−"} ${formatPrice(Math.abs(difference))}`}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Section>
  );
}

/** One line of the register: a round arrow mark, what it was, when and how, and the amount. */
function EntryRow({ entry, onRemove }: { entry: CashEntry; onRemove?: () => void }) {
  const incoming = entry.kind === "in";
  const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
  return (
    <li className="group flex items-center gap-3 py-2 pr-2 pl-3 transition-colors duration-fast hover:bg-surface-sunken">
      <span
        className={cn(
          "flex size-(--c-money-mark-size) shrink-0 items-center justify-center rounded-full",
          incoming ? "bg-money-in-subtle text-money-in" : "bg-money-out-subtle text-money-out",
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{entry.description}</span>
        <span className="text-caption text-text-muted tabular-nums">
          {formatTime(entry.createdAt)} · {cashMethodLabel[entry.method]}
          {isOrderEntry(entry) ? " · automático" : ""}
        </span>
      </span>
      <span className="font-semibold whitespace-nowrap tabular-nums">
        {incoming ? "+ " : "− "}
        {formatPrice(entry.amount)}
      </span>
      {onRemove ? (
        <Button
          variant="ghost"
          className="w-(--c-control-height-md) shrink-0 px-0 text-text-muted sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          aria-label={`Apagar o lançamento ${entry.description}, ${formatPrice(entry.amount)}`}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      ) : (
        <span className="w-(--c-control-height-md) shrink-0" />
      )}
    </li>
  );
}

type Filter = "all" | "in" | "out";

export function CashScreen() {
  const { store, orders, markOrderPaid } = useDashboard();
  const register = useDashboardStore((state) => state.registers[store.id] ?? null);
  const lastClosing = useDashboardStore((state) => state.closings[store.id] ?? null);
  const history = useDashboardStore((state) => state.closingHistory[store.id]);
  const manual = useDashboardStore((state) => state.cashEntries);
  const paidTimes = useDashboardStore((state) => state.paidTimes);
  const closeRegister = useDashboardStore((state) => state.closeRegister);
  const removeCashEntry = useDashboardStore((state) => state.removeCashEntry);
  const restoreCashEntry = useDashboardStore((state) => state.restoreCashEntry);
  const [closing, setClosing] = useState(false);
  const [preset, setPreset] = useState<Preset | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  // E for money in and S for money out, as long as nothing is being typed.
  useEffect(() => {
    if (!register) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || preset || closing) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
      const key = event.key.toLowerCase();
      if (key === "e") setPreset(otherIn);
      if (key === "s") setPreset(otherOut);
      if (key === "e" || key === "s") event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [register, preset, closing]);

  const entries = register
    ? [
        ...manual.filter(
          (entry) => entry.storeId === store.id && entry.createdAt >= register.openedAt,
        ),
        ...orderEntries(orders, paidTimes, store.id, register.openedAt),
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    : [];
  const totals = cashTotals(entries);
  const opening = register?.openingAmount ?? 0;
  const expectedCash = opening + totals.inCash - totals.outCash;
  const owed = unpaidOrders(orders);
  const owedTotal = owed.reduce((sum, order) => sum + order.total, 0);
  const shown = filter === "all" ? entries : entries.filter((entry) => entry.kind === filter);
  const inByMethod = cashMethods.map((method) => ({
    key: method,
    label: cashMethodLabel[method],
    color: methodColor[method],
    value: entries
      .filter((entry) => entry.kind === "in" && entry.method === method)
      .reduce((sum, entry) => sum + entry.amount, 0),
  }));
  const closings = history ?? (lastClosing ? [lastClosing] : []);

  const remove = (entry: CashEntry) => {
    removeCashEntry(entry.id);
    toast(
      "Lançamento apagado",
      <Button
        variant="secondary"
        size="sm"
        onClick={() => {
          restoreCashEntry(entry);
          dismissToasts();
        }}
      >
        Desfazer
      </Button>,
    );
  };

  const exportDay = () => {
    download(`caixa-${store.slug}-${toIsoDay(new Date())}.csv`, entriesCsv(entries));
    toast("Planilha do caixa baixada");
  };

  return (
    <Screen
      title="Caixa"
      description={
        register
          ? `Aberto ${toIsoDay(new Date(register.openedAt)) === toIsoDay(new Date()) ? "hoje" : `em ${formatDayMonth(toIsoDay(new Date(register.openedAt)))}`} às ${formatTime(register.openedAt)}`
          : "Fechado"
      }
      actions={
        register ? (
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={exportDay}
              disabled={entries.length === 0}
              aria-label="Baixar os lançamentos em planilha"
            >
              <Download aria-hidden />
              <span className="max-sm:hidden">Baixar</span>
            </Button>
            <Button variant="secondary" onClick={() => setClosing(true)}>
              <Lock aria-hidden />
              Fechar o caixa
            </Button>
          </div>
        ) : undefined
      }
    >
      {register ? (
        <>
          <section
            aria-label="Gaveta"
            className="relative flex flex-col gap-5 overflow-hidden rounded-lg border border-border bg-surface p-(--c-card-padding) sm:flex-row sm:items-end sm:justify-between"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 flex h-1">
              <span className="bg-money-in" style={{ flexGrow: Math.max(totals.in, 1) }} />
              <span className="bg-money-out" style={{ flexGrow: totals.out }} />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="flex items-center gap-1.5 text-body-sm text-text-muted">
                <Banknote className="size-4" aria-hidden />
                Na gaveta agora
              </p>
              <p className="tracking-tight text-(length:--c-hero-figure-size) leading-none font-semibold">
                {formatPrice(expectedCash)}
              </p>
              <p className="text-body-sm text-text-muted tabular-nums">
                {formatPrice(opening)} da abertura
                {totals.inCash > 0 ? ` + ${formatPrice(totals.inCash)}` : ""}
                {totals.outCash > 0 ? ` − ${formatPrice(totals.outCash)}` : ""} em dinheiro
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <Button size="lg" onClick={() => setPreset(otherIn)}>
                <ArrowDownLeft aria-hidden />
                Entrada
                <Kbd className="max-sm:hidden">E</Kbd>
              </Button>
              <Button size="lg" variant="danger" onClick={() => setPreset(otherOut)}>
                <ArrowUpRight aria-hidden />
                Saída
                <Kbd className="max-sm:hidden">S</Kbd>
              </Button>
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile label="Entradas" value={formatPrice(totals.in)} mark="money-in" />
            <StatTile label="Saídas" value={formatPrice(totals.out)} mark="money-out" />
            <StatTile label="Saldo do dia" value={formatPrice(totals.in - totals.out)} />
            <StatTile
              label="A receber"
              value={formatPrice(owedTotal)}
              hint={formatCount(owed.length, "pedido em aberto", "pedidos em aberto")}
            />
          </dl>

          <div role="group" aria-label="Atalhos" className="flex flex-wrap items-center gap-2">
            <span className="text-body-sm text-text-muted">Atalhos</span>
            {presets.map((item) => {
              const Icon = item.kind === "in" ? ArrowDownLeft : ArrowUpRight;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setPreset(item)}
                  className="flex h-(--c-control-height-sm) items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-body-sm focus-ring transition-colors duration-fast hover:border-border-strong hover:bg-surface-sunken"
                >
                  <Icon
                    className={cn(
                      "size-4",
                      item.kind === "in" ? "text-money-in" : "text-money-out",
                    )}
                    aria-hidden
                  />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Section
              title="Lançamentos"
              className="lg:col-span-2"
              action={
                <Segmented
                  label="Mostrar"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "all", label: "Todos" },
                    { value: "in", label: "Entradas" },
                    { value: "out", label: "Saídas" },
                  ]}
                />
              }
            >
              {shown.length === 0 ? (
                <EmptyState
                  size="sm"
                  icon={Wallet}
                  title={
                    filter === "out"
                      ? "Nenhuma saída ainda"
                      : filter === "in"
                        ? "Nenhuma entrada ainda"
                        : "Nenhum lançamento ainda"
                  }
                  description="Os pedidos pagos entram sozinhos. Para o resto, use Entrada e Saída ou as teclas E e S."
                />
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface text-body-sm">
                  {shown.map((entry) => (
                    <EntryRow
                      key={entry.id}
                      entry={entry}
                      onRemove={isOrderEntry(entry) ? undefined : () => remove(entry)}
                    />
                  ))}
                </ul>
              )}
            </Section>

            <div className="flex min-w-0 flex-col gap-6">
              <Section title="Entradas por forma">
                <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
                  <SegmentBar
                    label="Entradas por forma de pagamento"
                    slices={inByMethod}
                    format={formatPrice}
                  />
                  <SliceLegend slices={inByMethod} format={formatPrice} />
                </div>
              </Section>

              <Section
                title="A receber"
                action={
                  owed.length > 4 ? (
                    <Link
                      href={routes.dashboardOrders}
                      className="rounded-sm text-body-sm text-text-muted focus-ring hover:text-text"
                    >
                      Ver todos
                    </Link>
                  ) : null
                }
              >
                {owed.length === 0 ? (
                  <p className="flex items-center gap-2 rounded-lg border border-border bg-surface p-4 text-body-sm text-text-muted">
                    <Check className="size-4 text-success" aria-hidden />
                    Nenhum pedido esperando pagamento.
                  </p>
                ) : (
                  <ul className="divide-y divide-border rounded-lg border border-border bg-surface text-body-sm">
                    {owed.slice(0, 4).map((order) => (
                      <li key={order.id} className="flex items-center gap-3 py-2 pr-2 pl-4">
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate">
                            Nº {order.number} · {order.buyerName}
                          </span>
                          <span className="text-caption text-text-muted tabular-nums">
                            {formatPrice(order.total)} · entrega{" "}
                            {formatDayMonth(order.deliveryDate)}
                          </span>
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            markOrderPaid(order.id);
                            toast(`Pedido Nº ${order.number} recebido. Entrou no caixa.`);
                          }}
                        >
                          Recebido
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
          </div>
        </>
      ) : (
        <>
          <OpenRegister
            key={store.id}
            storeId={store.id}
            lastCount={lastClosing?.countedCash ?? null}
          />
          {closings.length === 0 ? (
            <p className="flex items-center gap-2 text-body-sm text-text-muted">
              <History className="size-4" aria-hidden />
              Os dias fechados aparecem aqui, com o que entrou, saiu e foi contado.
            </p>
          ) : (
            <ClosingHistory closings={closings} />
          )}
        </>
      )}
      <Dialog open={preset !== null} onOpenChange={(next) => (next ? undefined : setPreset(null))}>
        {preset ? (
          <QuickEntry
            key={preset.label}
            storeId={store.id}
            preset={preset}
            onDone={() => setPreset(null)}
          />
        ) : null}
      </Dialog>
      <Dialog open={closing} onOpenChange={setClosing}>
        {closing ? (
          <CloseRegister
            expectedCash={expectedCash}
            rows={[
              ["Abertura", formatPrice(opening)],
              ["Entradas em dinheiro", formatPrice(totals.inCash)],
              ["Saídas em dinheiro", `− ${formatPrice(totals.outCash)}`],
            ]}
            onCancel={() => setClosing(false)}
            onClose={(countedCash) => {
              closeRegister(store.id, {
                expectedCash,
                countedCash,
                totalIn: totals.in,
                totalOut: totals.out,
              });
              setClosing(false);
              toast(`Caixa fechado. ${differenceText(countedCash - expectedCash)}.`);
            }}
          />
        ) : null}
      </Dialog>
    </Screen>
  );
}
