"use client";

import { CalendarHeart, Plus, RotateCcw, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import type { OrderItem } from "@/data/schemas/order";
import { Avatar } from "@/design-system/components/avatar";
import { Badge } from "@/design-system/components/badge";
import { ItemPhoto } from "@/design-system/components/item-photo";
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
import { useItemPhoto } from "./use-item-photo";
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

const segmentBadge: Record<CustomerSegment, string> = {
  once: "Comprou uma vez",
  inactive: "Sem comprar há 60 dias",
  date: "Data chegando",
  top: "Entre os que mais compram",
};

function awayText(days: number | null): string {
  if (days === null) return "Nunca";
  if (days === 0) return "Hoje";
  return days === 1 ? "Ontem" : `Há ${days} dias`;
}

type ProfileProps = {
  row: CustomerRow;
  whatsapp: string;
  onRepeat: (items: OrderItem[]) => void;
};

function Profile({ row, whatsapp, onRepeat }: ProfileProps) {
  const { today } = useDashboard();
  const { customer, stats } = row;
  const saveCustomerEdit = useDashboardStore((state) => state.saveCustomerEdit);
  const [dateLabel, setDateLabel] = useState("");
  const [dateDay, setDateDay] = useState("");
  const [dateMonth, setDateMonth] = useState("1");
  const dayNumber = Number(dateDay);
  const dateReady = dateLabel.trim().length >= 2 && dayNumber >= 1 && dayNumber <= 31;
  const photoOf = useItemPhoto();
  const average = stats.orders.length > 0 ? Math.round(stats.total / stats.orders.length) : 0;
  const soon = row.nextDate && dateIsSoon(row) ? row.nextDate : null;
  const history = [...stats.orders].sort((a, b) => placedOn(b).localeCompare(placedOn(a)));

  return (
    <SheetContent
      title={customer.name}
      description={`${customer.phone} · ${customer.neighborhood}`}
      size="lg"
      toolbar={
        row.segments.length > 0 ? (
          <ul aria-label="Grupos" className="flex flex-wrap gap-1.5">
            {row.segments.map((segment) => (
              <li key={segment}>
                <Badge
                  tone={segment === "inactive" || segment === "once" ? "neutral" : "accentSoft"}
                >
                  {segmentBadge[segment]}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null
      }
      footer={
        <>
          <a
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp" }), "flex-1")}
          >
            <WhatsAppIcon aria-hidden />
            {soon ? "Lembrar no WhatsApp" : "Chamar no WhatsApp"}
          </a>
          {row.lastOrder ? (
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => onRepeat(row.lastOrder?.items ?? [])}
            >
              <RotateCcw aria-hidden />
              Repetir último pedido
            </Button>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <dl className="grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-surface">
          {[
            [
              "Total gasto",
              formatPrice(stats.total),
              average ? `${formatPrice(average)} por pedido` : "—",
            ],
            [
              "Pedidos",
              String(stats.orders.length),
              stats.orders.length === 1 ? "pedido" : "pedidos",
            ],
            [
              "Última compra",
              awayText(row.daysAway),
              stats.lastOrderDay ? formatDayMonth(stats.lastOrderDay) : "—",
            ],
          ].map(([label, value, note]) => (
            <div key={label} className="flex min-w-0 flex-col gap-0.5 p-3">
              <dt className="text-caption text-text-muted">{label}</dt>
              <dd className="truncate font-heading text-subheading font-bold tabular-nums">
                {value}
              </dd>
              <dd className="truncate text-caption text-text-muted tabular-nums">{note}</dd>
            </div>
          ))}
        </dl>

        {soon ? (
          <div className="flex items-center gap-3 rounded-lg bg-accent-subtle p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-solid text-on-accent-solid">
              <CalendarHeart className="size-5" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold text-accent-text">{soon.label}</span>
              <span className="text-body-sm text-text-muted">
                {formatDayMonth(soon.date)} · {daysLeftText(soon.daysLeft)}. Ofereça as flores antes
                que comprem em outro lugar.
              </span>
            </div>
          </div>
        ) : null}

        <Section title="Datas importantes">
          {customer.importantDates.length === 0 ? (
            <p className="text-body-sm text-text-muted">
              Nenhuma data anotada. Pergunte no próximo pedido para quem são as flores.
            </p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {customer.importantDates.map((item, index) => (
                <li
                  key={`${item.label}-${item.month}-${item.day}`}
                  className="group flex items-center gap-3 rounded-md border border-border bg-surface p-2 text-body-sm"
                >
                  <span className="flex size-11 shrink-0 flex-col items-center justify-center overflow-hidden rounded-sm border border-border text-center leading-none">
                    <span className="w-full bg-brand py-0.5 text-caption font-bold text-on-brand uppercase">
                      {months[item.month - 1].slice(0, 3)}
                    </span>
                    <span className="flex flex-1 items-center font-heading text-body font-bold tabular-nums">
                      {item.day}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{item.label}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-(--c-control-height-sm) shrink-0 px-0 text-text-muted"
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
            <div className="min-w-0 flex-1 basis-40">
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
            <div className="w-32">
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
            className="bg-warning-subtle"
            onBlur={(event) => {
              const notes = event.target.value.trim();
              if (notes === (customer.notes ?? "")) return;
              saveCustomerEdit(customer.id, { notes });
              toast("Observação salva");
            }}
          />
        </Section>

        <Section title={`Histórico · ${formatCount(history.length, "pedido", "pedidos")}`}>
          {history.length === 0 ? (
            <p className="text-body-sm text-text-muted">Ainda não comprou nesta loja.</p>
          ) : (
            <ol className="flex flex-col">
              {history.map((order, index) => (
                <li key={order.id} className="relative flex gap-3 pb-3 last:pb-0">
                  {index < history.length - 1 ? (
                    <span
                      aria-hidden
                      className="absolute top-12 bottom-0 left-5 border-l border-dashed border-border-strong"
                    />
                  ) : null}
                  <ItemPhoto image={photoOf(order.items[0].productId)} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-body-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="min-w-0 truncate font-semibold">
                        {order.items[0].name}
                        {order.items.length > 1 ? (
                          <span className="font-normal text-text-muted">
                            {" "}
                            +{order.items.length - 1}
                          </span>
                        ) : null}
                      </span>
                      <span className="font-semibold tabular-nums">{formatPrice(order.total)}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-text-muted">
                      <span className="min-w-0 truncate">
                        {formatDayMonth(placedOn(order))} · Nº {order.number} · para{" "}
                        {order.recipientName}
                      </span>
                      {order.deliveryDate >= today ? (
                        <StatusBadge status={order.status} />
                      ) : (
                        <button
                          type="button"
                          onClick={() => onRepeat(order.items)}
                          className="shrink-0 rounded-sm font-semibold text-brand-text underline-offset-4 focus-ring hover:underline"
                        >
                          Repetir
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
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
  const [start, setStart] = useState<OrderStart | null>(null);
  // The group lives in the address, so other screens can link to it.
  const filtro = params.get("filtro");
  const segment = isSegment(filtro) ? filtro : null;
  // The open customer also lives in the address, so the search can open one from anywhere.
  const openId = params.get("cliente");
  const setOpenId = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set("cliente", id);
    else next.delete("cliente");
    const search = next.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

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
  const repeat = (row: CustomerRow, items = row.lastOrder?.items) => {
    setOpenId(null);
    setStart({ customer: row.customer, items });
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
              className="-mx-4 scrollbar-none flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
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
              size="sm"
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
          <Profile
            row={open}
            whatsapp={whatsappFor(open)}
            onRepeat={(items) => repeat(open, items)}
          />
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
