"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CreditCard,
  Lock,
  QrCode,
  Trash2,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { cashMethodLabel, cashMethods, type CashEntry, type CashMethod } from "@/data/schemas/cash";
import { Button } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { ChoiceCards } from "@/design-system/components/choice-cards";
import { Dialog, DialogContent } from "@/design-system/components/dialog";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { Kbd } from "@/design-system/components/kbd";
import { MoneyInput } from "@/design-system/components/money-input";
import { dismissToasts, toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import {
  formatDayMonth,
  formatPrice,
  formatPriceInput,
  formatTime,
  parsePrice,
} from "@/lib/format";

import { MonthSummary } from "./cash-month";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore, type Closing } from "./dashboard-store";
import { placedOn } from "./metrics";
import { Screen, Section } from "./screen";

/** What goes in and out of a flower shop's register most days, one tap away. */
type Preset = {
  label: string;
  kind: CashEntry["kind"];
  method: CashMethod;
  /** Left out, the shop writes what it was. */
  description?: string;
};
const presets: Preset[] = [
  { label: "Venda no balcão", kind: "in", method: "pix", description: "Venda no balcão" },
  { label: "Compra de flores", kind: "out", method: "cash", description: "Compra de flores" },
  { label: "Entregador", kind: "out", method: "cash", description: "Entregador" },
  { label: "Embalagens", kind: "out", method: "cash", description: "Embalagens" },
  { label: "Outra entrada", kind: "in", method: "cash" },
  { label: "Outra saída", kind: "out", method: "cash" },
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
/** Round values a florist types most, one tap away (in cents). */
const quickAmounts: Record<CashEntry["kind"], number[]> = {
  in: [5000, 10000, 15000, 20000],
  out: [2000, 5000, 10000, 20000],
};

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
      title={preset.label}
      description={incoming ? "Dinheiro que entrou no caixa." : "Dinheiro que saiu do caixa."}
      icon={incoming ? <ArrowDownLeft /> : <ArrowUpRight />}
      tone={incoming ? "brand" : "accent"}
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
          <Button type="submit" form="cash-entry-form">
            {value !== null && value > 0 ? `Registrar ${formatPrice(value)}` : "Registrar"}
          </Button>
        </>
      }
    >
      <form id="cash-entry-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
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
              {formatPrice(cents).replace(",00", "")}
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
      description="Conte o dinheiro da gaveta e compare com o esperado. Depois de fechar, os lançamentos de hoje saem desta tela."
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

function LastClosing({ closing }: { closing: Closing }) {
  const difference = closing.countedCash - closing.expectedCash;
  return (
    <Section title="Último fechamento">
      <dl className="flex flex-col gap-1.5 rounded-lg border border-border bg-surface p-4 text-body-sm">
        {[
          [
            "Quando",
            `${formatDayMonth(closing.closedAt.slice(0, 10))} às ${formatTime(closing.closedAt)}`,
          ],
          ["Dinheiro esperado", formatPrice(closing.expectedCash)],
          ["Dinheiro contado", formatPrice(closing.countedCash)],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-text-muted">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold">
          <dt>Diferença</dt>
          <dd className={difference === 0 ? "text-success" : "text-danger"}>
            {differenceText(difference)}
          </dd>
        </div>
      </dl>
    </Section>
  );
}

function OpenRegister({ storeId, suggested }: { storeId: string; suggested: number }) {
  const openRegister = useDashboardStore((state) => state.openRegister);
  const [opening, setOpening] = useState(formatPriceInput(suggested));
  const [tried, setTried] = useState(false);
  const value = parsePrice(opening);

  return (
    <EmptyState
      icon={Lock}
      title="O caixa está fechado"
      description="Abra o caixa informando quanto há em dinheiro na gaveta. As vendas pagas do dia entram sozinhas."
      action={
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setTried(true);
            if (value !== null) openRegister(storeId, value);
          }}
          className="flex flex-col items-stretch gap-3 text-left"
        >
          <Field
            label="Dinheiro na gaveta (R$)"
            error={tried && value === null ? "Informe o valor em dinheiro, como 100,00" : undefined}
          >
            {(field) => (
              <Input
                placeholder="0,00"
                {...field}
                inputMode="decimal"
                value={opening}
                onChange={(event) => setOpening(event.target.value)}
              />
            )}
          </Field>
          <Button type="submit">Abrir o caixa</Button>
        </form>
      }
    />
  );
}

function Total({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-4",
        strong && "max-sm:col-span-2",
      )}
    >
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

const DEFAULT_OPENING = 10000;

export function CashScreen() {
  const { store, orders, today } = useDashboard();
  const register = useDashboardStore((state) => state.registers[store.id] ?? null);
  const lastClosing = useDashboardStore((state) => state.closings[store.id] ?? null);
  const manual = useDashboardStore((state) => state.cashEntries);
  const closeRegister = useDashboardStore((state) => state.closeRegister);
  const removeCashEntry = useDashboardStore((state) => state.removeCashEntry);
  const restoreCashEntry = useDashboardStore((state) => state.restoreCashEntry);
  const [closing, setClosing] = useState(false);
  const [preset, setPreset] = useState<Preset | null>(null);

  // Paid orders placed today enter the register on their own.
  const fromOrders: CashEntry[] = orders
    .filter((order) => order.paid && order.createdAt && placedOn(order) === today)
    .map((order) => ({
      id: `order-${order.id}`,
      storeId: store.id,
      kind: "in",
      description: `Pedido Nº ${order.number}`,
      amount: order.total,
      method: order.paymentMethod ?? "pix",
      createdAt: order.createdAt ?? "",
    }));
  const own = manual.filter((entry) => entry.storeId === store.id);
  const entries = [...own, ...fromOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const sum = (kind: CashEntry["kind"], method?: CashMethod) =>
    entries
      .filter((entry) => entry.kind === kind && (!method || entry.method === method))
      .reduce((total, entry) => total + entry.amount, 0);
  const opening = register?.openingAmount ?? 0;
  const net = (method: CashMethod) => sum("in", method) - sum("out", method);
  const expectedCash = opening + net("cash");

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

  return (
    <Screen
      title="Caixa"
      description={register ? `Aberto às ${formatTime(register.openedAt)}` : undefined}
      actions={
        register ? (
          <Button variant="secondary" onClick={() => setClosing(true)}>
            <Lock aria-hidden />
            Fechar o caixa
          </Button>
        ) : undefined
      }
    >
      {register ? (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Total label="Saldo do dia" value={formatPrice(sum("in") - sum("out"))} strong />
            <Total label="Entradas" value={formatPrice(sum("in"))} />
            <Total label="Saídas" value={formatPrice(sum("out"))} />
          </dl>

          <Section title="Lançar">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {presets.map((item) => {
                const Icon = item.kind === "in" ? ArrowDownLeft : ArrowUpRight;
                return (
                  <li key={item.label} className="flex">
                    <Button
                      variant="secondary"
                      size="lg"
                      className="min-w-0 flex-1 justify-start px-3"
                      onClick={() => setPreset(item)}
                    >
                      <Icon
                        className={item.kind === "in" ? "text-success" : "text-danger"}
                        aria-hidden
                      />
                      <span className="truncate">{item.label}</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section title="Por forma de pagamento">
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface text-body-sm">
              {cashMethods.map((method) => (
                <li key={method} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span className="flex min-w-0 flex-col">
                    <span>{cashMethodLabel[method]}</span>
                    {method === "cash" ? (
                      <span className="text-text-muted">
                        Na gaveta: {formatPrice(expectedCash)}, com os {formatPrice(opening)} da
                        abertura
                      </span>
                    ) : null}
                  </span>
                  <span className="font-semibold tabular-nums">{formatPrice(net(method))}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Lançamentos de hoje">
            {entries.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Nenhum lançamento hoje"
                description="As vendas pagas entram sozinhas. Use os botões de Lançar para as saídas e as vendas no balcão."
              />
            ) : (
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface text-body-sm">
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-center gap-3 py-1.5 pr-2 pl-4">
                    <span className="flex min-w-0 flex-1 flex-col py-1">
                      <span className="truncate">{entry.description}</span>
                      <span className="text-text-muted tabular-nums">
                        {formatTime(entry.createdAt)} · {cashMethodLabel[entry.method]}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "font-semibold whitespace-nowrap tabular-nums",
                        entry.kind === "out" && "text-danger",
                      )}
                    >
                      {entry.kind === "out" ? "- " : ""}
                      {formatPrice(entry.amount)}
                    </span>
                    {entry.id.startsWith("order-") ? (
                      <span className="w-(--c-control-height-md) shrink-0" />
                    ) : (
                      <Button
                        variant="ghost"
                        className="w-(--c-control-height-md) shrink-0 px-0"
                        aria-label={`Apagar o lançamento ${entry.description}, ${formatPrice(entry.amount)}`}
                        onClick={() => remove(entry)}
                      >
                        <Trash2 aria-hidden />
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      ) : (
        <>
          <OpenRegister
            key={store.id}
            storeId={store.id}
            suggested={lastClosing?.countedCash ?? DEFAULT_OPENING}
          />
          {lastClosing ? <LastClosing closing={lastClosing} /> : null}
        </>
      )}
      <MonthSummary />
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
              ["Entradas em dinheiro", formatPrice(sum("in", "cash"))],
              ["Saídas em dinheiro", `- ${formatPrice(sum("out", "cash"))}`],
            ]}
            onCancel={() => setClosing(false)}
            onClose={(countedCash) => {
              closeRegister(store.id, { expectedCash, countedCash });
              setClosing(false);
              toast(`Caixa fechado. ${differenceText(countedCash - expectedCash)}.`);
            }}
          />
        ) : null}
      </Dialog>
    </Screen>
  );
}
