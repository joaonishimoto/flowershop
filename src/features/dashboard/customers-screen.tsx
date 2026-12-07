"use client";

import { Plus, RotateCcw, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Avatar } from "@/design-system/components/avatar";
import { Button, buttonVariants } from "@/design-system/components/button";
import { Chip } from "@/design-system/components/chip";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { EmptyState } from "@/design-system/components/empty-state";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input, Textarea } from "@/design-system/components/input";
import { Select } from "@/design-system/components/select";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatCount, formatDayMonth, formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import {
  customerRows,
  customerSegmentLabel,
  customerSegments,
  DATE_SOON_DAYS,
  isSegment,
  type CustomerRow,
  type CustomerSegment,
} from "./customer-segments";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { comebackMessage, reminderMessage } from "./messages";
import { placedOn } from "./metrics";
import { NewOrderForm, type OrderStart } from "./new-order-form";
import { Screen, Section } from "./screen";
import { StatusBadge } from "./status-badge";
import { useMessageTemplates } from "./use-messages";

const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/** What each group is for: the next step, in one line. */
const segmentHint: Record<CustomerSegment, string> = {
  once: "Compraram uma vez e não voltaram. Uma mensagem costuma trazer o segundo pedido.",
  inactive: "Sumiram há dois meses ou mais. Chame de volta com a mensagem pronta.",
  date: `Têm uma data nos próximos ${DATE_SOON_DAYS} dias. Ofereça as flores antes que comprem em outro lugar.`,
  top: "Quem mais comprou na loja. Vale um cuidado a mais.",
};

function daysLeftText(daysLeft: number): string {
  if (daysLeft === 0) return "é hoje";
  return daysLeft === 1 ? "é amanhã" : `em ${daysLeft} dias`;
}

const dateIsSoon = (row: CustomerRow) =>
  row.nextDate !== null && row.nextDate.daysLeft <= DATE_SOON_DAYS;

/** The ready-made message that fits the customer: the date coming up, or a hello. */
function useCustomerWhatsApp() {
  const { store } = useDashboard();
  const templates = useMessageTemplates();
  return (row: CustomerRow) =>
    whatsappLink(
      whatsappNumber(row.customer.phone),
      row.nextDate && dateIsSoon(row)
        ? reminderMessage(row.customer, store.name, row.nextDate, templates)
        : comebackMessage(row.customer, store.name, templates),
    );
}

function boughtText(row: CustomerRow): string {
  if (row.stats.orders.length === 0) return "Ainda não comprou";
  return `${formatPrice(row.stats.total)} · ${formatCount(row.stats.orders.length, "pedido", "pedidos")} · última compra ${formatDayMonth(row.stats.lastOrderDay ?? "")}`;
}

type ProfileProps = { row: CustomerRow; whatsapp: string; onRepeat: () => void };

function Profile({ row, whatsapp, onRepeat }: ProfileProps) {
  const { today } = useDashboard();
  const { customer, stats } = row;
  const saveCustomerEdit = useDashboardStore((state) => state.saveCustomerEdit);
  const [dateLabel, setDateLabel] = useState("");
  const [dateDay, setDateDay] = useState("");
  const [dateMonth, setDateMonth] = useState("1");
  const dayNumber = Number(dateDay);
  const dateReady = dateLabel.trim().length >= 2 && dayNumber >= 1 && dayNumber <= 31;

  return (
    <SheetContent
      title={customer.name}
      description={`${customer.phone} · ${customer.neighborhood}`}
      footer={
        <>
          {row.lastOrder ? (
            <Button variant="secondary" onClick={onRepeat}>
              <RotateCcw aria-hidden />
              Repetir último pedido
            </Button>
          ) : null}
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "whatsapp" })}
          >
            <WhatsAppIcon aria-hidden />
            WhatsApp
          </a>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-3 gap-2">
          {[
            ["Total gasto", formatPrice(stats.total)],
            ["Pedidos", String(stats.orders.length)],
            ["Última compra", stats.lastOrderDay ? formatDayMonth(stats.lastOrderDay) : "Nunca"],
          ].map(([label, value]) => (
            <div key={label} className="flex min-w-0 flex-col rounded-lg border border-border p-3">
              <dt className="text-caption text-text-muted">{label}</dt>
              <dd className="truncate font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <Section title="Datas importantes">
          {customer.importantDates.length === 0 ? (
            <p className="text-body-sm text-text-muted">
              Nenhuma data anotada. Pergunte no próximo pedido para quem são as flores.
            </p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {customer.importantDates.map((item, index) => (
                <li
                  key={`${item.label}-${item.month}-${item.day}`}
                  className="flex items-center gap-3 py-1 pr-1 pl-3 text-body-sm"
                >
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="text-text-muted tabular-nums">
                    {`${String(item.day).padStart(2, "0")}/${String(item.month).padStart(2, "0")}`}
                  </span>
                  <Button
                    variant="ghost"
                    className="w-(--c-control-height-md) shrink-0 px-0"
                    aria-label={`Tirar a data ${item.label}`}
                    onClick={() =>
                      saveCustomerEdit(customer.id, {
                        importantDates: customer.importantDates.filter((_, at) => at !== index),
                      })
                    }
                  >
                    <Trash2 aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <form
            noValidate
            className="flex flex-wrap items-start gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (!dateReady) return;
              saveCustomerEdit(customer.id, {
                importantDates: [
                  ...customer.importantDates,
                  { label: dateLabel.trim(), day: Number(dateDay), month: Number(dateMonth) },
                ],
              });
              setDateLabel("");
              setDateDay("");
              toast("Data anotada");
            }}
          >
            <div className="min-w-0 basis-full">
              <Input
                aria-label="O que é a data"
                placeholder="Aniversário da mãe"
                value={dateLabel}
                onChange={(event) => setDateLabel(event.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="w-16">
              <Input
                aria-label="Dia"
                placeholder="Dia"
                inputMode="numeric"
                className="text-center tabular-nums"
                value={dateDay}
                onChange={(event) => setDateDay(event.target.value.replace(/\D/g, "").slice(0, 2))}
              />
            </div>
            <div className="min-w-0 flex-1">
              <Select
                aria-label="Mês"
                value={dateMonth}
                onChange={(event) => setDateMonth(event.target.value)}
              >
                {months.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              type="submit"
              variant="secondary"
              className="w-(--c-control-height-md) shrink-0 px-0"
              aria-label="Anotar a data"
              disabled={!dateReady}
            >
              <Plus aria-hidden />
            </Button>
          </form>
        </Section>

        <Section title="Observações">
          <Textarea
            key={customer.notes ?? ""}
            aria-label={`Observações sobre ${customer.name}`}
            placeholder="Gostos, alergias, como prefere o cartão"
            defaultValue={customer.notes ?? ""}
            onBlur={(event) => {
              const notes = event.target.value.trim();
              if (notes === (customer.notes ?? "")) return;
              saveCustomerEdit(customer.id, { notes });
              toast("Observação salva");
            }}
          />
        </Section>

        <Section title="Histórico">
          {stats.orders.length === 0 ? (
            <p className="text-body-sm text-text-muted">Ainda não comprou nesta loja.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {[...stats.orders]
                .sort((a, b) => placedOn(b).localeCompare(placedOn(a)))
                .map((order) => (
                  <li key={order.id} className="flex flex-col gap-1 px-3 py-2 text-body-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate font-semibold">{order.items[0].name}</span>
                      <span className="tabular-nums">{formatPrice(order.total)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-text-muted">
                      <span className="min-w-0 truncate">
                        Nº {order.number} · {formatDayMonth(placedOn(order))} · para{" "}
                        {order.recipientName}
                      </span>
                      {order.deliveryDate >= today ? <StatusBadge status={order.status} /> : null}
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </Section>
      </div>
    </SheetContent>
  );
}

const iconButton = "w-(--c-control-height-md) shrink-0 px-0 sm:w-auto sm:px-3";

export function CustomersScreen() {
  const { customers, orders, today } = useDashboard();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const whatsappFor = useCustomerWhatsApp();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [start, setStart] = useState<OrderStart | null>(null);
  // The group lives in the address, so other screens can link to it.
  const filtro = params.get("filtro");
  const segment = isSegment(filtro) ? filtro : null;

  if (!today) return <Screen title="Clientes">{null}</Screen>;

  const all = customerRows(customers, orders, today);
  const text = query.trim().toLowerCase();
  const rows = all
    .filter((row) => !segment || row.segments.includes(segment))
    .filter((row) => `${row.customer.name} ${row.customer.phone}`.toLowerCase().includes(text))
    // Each group puts first the one to call first.
    .sort((a, b) =>
      segment === "date"
        ? (a.nextDate?.daysLeft ?? 0) - (b.nextDate?.daysLeft ?? 0)
        : segment === "inactive"
          ? (a.daysAway ?? 0) - (b.daysAway ?? 0)
          : 0,
    );
  const open = all.find((row) => row.customer.id === openId) ?? null;

  const setSegment = (next: CustomerSegment | null) =>
    router.replace(next ? `${pathname}?filtro=${next}` : pathname, { scroll: false });
  const repeat = (row: CustomerRow) => {
    setOpenId(null);
    setStart({ customer: row.customer, items: row.lastOrder?.items });
  };

  return (
    <Screen title="Clientes">
      {all.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum cliente ainda"
          description="Quem comprar na vitrine entra nesta lista sozinho. Quem compra no balcão entra quando você anota o pedido."
          action={
            <Link
              href={routes.dashboardOrders}
              className={buttonVariants({ variant: "secondary" })}
            >
              Anotar um pedido
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nome ou telefone"
              aria-label="Buscar clientes"
              className="sm:max-w-64"
            />
            <div
              role="group"
              aria-label="Grupos de clientes"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
            >
              <Chip pressed={segment === null} onClick={() => setSegment(null)}>
                Todos ({all.length})
              </Chip>
              {customerSegments.map((item) => (
                <Chip
                  key={item}
                  pressed={segment === item}
                  onClick={() => setSegment(segment === item ? null : item)}
                >
                  {customerSegmentLabel[item]} (
                  {all.filter((row) => row.segments.includes(item)).length})
                </Chip>
              ))}
            </div>
            {segment ? (
              <p className="text-body-sm text-text-muted">{segmentHint[segment]}</p>
            ) : null}
          </div>

          {rows.length === 0 ? (
            <EmptyState
              icon={Users}
              title={text ? "Nenhum cliente encontrado" : "Ninguém neste grupo agora"}
              description={
                text
                  ? "Confira o nome ou o telefone e tente de novo."
                  : "Quando um cliente entrar neste grupo, ele aparece aqui."
              }
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery("");
                    setSegment(null);
                  }}
                >
                  Ver todos os clientes
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
              {rows.map((row) => (
                <li key={row.customer.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                  <Avatar name={row.customer.name} size="sm" className="max-sm:hidden" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <button
                      type="button"
                      onClick={() => setOpenId(row.customer.id)}
                      className="truncate rounded-sm text-left font-semibold underline-offset-4 focus-ring hover:underline"
                      aria-label={`Abrir o perfil de ${row.customer.name}`}
                    >
                      {row.customer.name}
                    </button>
                    <p className="text-body-sm text-text-muted tabular-nums">{boughtText(row)}</p>
                    {row.nextDate && dateIsSoon(row) ? (
                      <p className="text-body-sm font-semibold text-brand-text">
                        {row.nextDate.label} · {formatDayMonth(row.nextDate.date)} ·{" "}
                        {daysLeftText(row.nextDate.daysLeft)}
                      </p>
                    ) : null}
                  </div>
                  {row.lastOrder ? (
                    <Button
                      variant="secondary"
                      className={iconButton}
                      aria-label={`Repetir o último pedido de ${row.customer.name}`}
                      onClick={() => repeat(row)}
                    >
                      <RotateCcw aria-hidden />
                      <span className="max-sm:hidden">Repetir</span>
                    </Button>
                  ) : null}
                  <a
                    href={whatsappFor(row)}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(buttonVariants({ variant: "whatsapp" }), iconButton)}
                    aria-label={`Chamar ${row.customer.name} no WhatsApp`}
                  >
                    <WhatsAppIcon aria-hidden />
                    <span className="max-sm:hidden">WhatsApp</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <Dialog open={open !== null} onOpenChange={(next) => (next ? undefined : setOpenId(null))}>
        {open ? (
          <Profile row={open} whatsapp={whatsappFor(open)} onRepeat={() => repeat(open)} />
        ) : null}
      </Dialog>
      <NewOrderForm
        start={start}
        onDone={(order) => {
          setStart(null);
          if (order) router.push(`${routes.dashboardOrders}?pedido=${order.id}`);
        }}
      />
    </Screen>
  );
}
