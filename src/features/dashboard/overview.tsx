"use client";

import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bell,
  BellOff,
  Check,
  CircleCheck,
  CircleDashed,
} from "lucide-react";
import Link from "next/link";

import type { Order } from "@/data/schemas/order";
import { Button, buttonVariants } from "@/design-system/components/button";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Progress } from "@/design-system/components/progress";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { upcomingCommemorativeDates } from "@/lib/commemorative-dates";
import { formatCount, formatDayMonth, formatLongDate, formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useNow } from "@/lib/use-now";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { Deadline } from "./deadline";
import { reminderMessage } from "./messages";
import {
  advanceLabelFor,
  changePercent,
  compareSales,
  upcomingCustomerDates,
  type SalesComparison,
} from "./metrics";
import { chime } from "./new-order-alert";
import { useAdvanceOrder } from "./order-actions";
import { countQueues, loadByWindow, mostUrgent, queueLabel, queues } from "./order-queue";
import { Screen, Section } from "./screen";

const listClassName = "divide-y divide-border rounded-lg border border-border bg-surface";

/** The order with the closest deadline, with the button that moves it on. */
function UrgentOrder({ order, now }: { order: Order; now: Date }) {
  const advance = useAdvanceOrder();
  const label = advanceLabelFor(order);

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-caption font-semibold text-text-muted">Mais urgente</span>
          <Deadline order={order} now={now} />
        </p>
        <p className="truncate font-semibold">
          <span className="font-mono text-body-sm font-normal text-text-muted">
            Nº {order.number}{" "}
          </span>
          {order.items[0].name}
          {order.items.length > 1 ? (
            <span className="font-normal text-text-muted"> +{order.items.length - 1}</span>
          ) : null}
        </p>
        <p className="truncate text-body-sm text-text-muted">
          {order.recipientName} · {order.neighborhood}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link
          href={`${routes.dashboardOrders}?pedido=${order.id}`}
          className={cn(buttonVariants({ variant: "secondary" }), "flex-1 sm:flex-none")}
        >
          Abrir
        </Link>
        {label ? (
          <Button className="flex-1 sm:flex-none" onClick={() => advance(order)}>
            {label}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** What asks for action, each count a door to the list already filtered. */
function Queues({ orders, now, today }: { orders: Order[]; now: Date; today: string }) {
  const counts = countQueues(orders, now, today);

  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {queues.map((queue) => {
        const count = counts[queue];
        return (
          <li key={queue} className="flex last:col-span-2 sm:last:col-span-1">
            <Link
              href={`${routes.dashboardOrders}?${queue === "atrasados" || queue === "a-pagar" ? "filtro" : "fila"}=${queue}`}
              className="flex min-w-0 flex-1 flex-col gap-0.5 rounded-lg bg-surface p-3 focus-ring transition-colors duration-fast hover:bg-surface-sunken"
            >
              {/* Soft cards: no border, and only the number carries the colour. */}
              <span
                className={cn(
                  "text-title font-semibold tabular-nums",
                  count === 0
                    ? "text-text-muted"
                    : queue === "atrasados"
                      ? "text-danger"
                      : queue === "novos"
                        ? "text-accent-text"
                        : "text-text",
                )}
              >
                {count}
              </span>
              <span className={cn("text-body-sm", count === 0 ? "text-text-muted" : "text-text")}>
                {queueLabel[queue]}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The day by delivery window: how many orders and how many are ready to leave. */
function Today({ orders, today }: { orders: Order[]; today: string }) {
  const { delivery } = useDashboard();
  const loads = loadByWindow(orders, today, delivery?.slots.map((slot) => slot.window) ?? []);

  if (loads.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border-strong px-4 py-6 text-center text-body-sm text-text-muted">
        Nenhuma entrega ou retirada marcada para hoje.
      </p>
    );
  }

  return (
    <ol className={listClassName}>
      {loads.map((load) => (
        <li key={load.window}>
          <Link
            href={routes.dashboardDeliveries}
            className="flex items-center gap-3 px-4 py-3 text-body-sm focus-ring transition-colors duration-fast hover:bg-surface-sunken"
          >
            <span className="w-24 shrink-0 font-semibold tabular-nums">{load.window}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex flex-wrap justify-between gap-x-3 text-text-muted">
                <span>
                  {formatCount(load.total, "pedido", "pedidos")}
                  {load.pickups > 0
                    ? ` · ${formatCount(load.pickups, "retirada", "retiradas")}`
                    : ""}
                </span>
                <span
                  className={load.done === load.total ? "font-semibold text-success" : undefined}
                >
                  {load.done === load.total
                    ? "Tudo pronto"
                    : `${load.done} de ${load.total} prontos`}
                </span>
              </span>
              <Progress value={load.done} max={load.total} label={`Prontos, ${load.window}`} />
            </span>
            <ArrowRight className="size-4 shrink-0 text-text-muted" aria-hidden />
          </Link>
        </li>
      ))}
    </ol>
  );
}

const daysLeftLabel = (days: number) =>
  days === 0 ? "Hoje" : days === 1 ? "Amanhã" : `Em ${days} dias`;

/** Customers' dates in the next two weeks, each one message away from a sale. */
function SellAgain({ today }: { today: string }) {
  const { customers, store } = useDashboard();
  const dates = upcomingCustomerDates(customers, today, 14);
  const trade = upcomingCommemorativeDates(today, 2).filter((item) => item.daysLeft <= 30);

  if (dates.length === 0 && trade.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border-strong px-4 py-6 text-center text-body-sm text-text-muted">
        Nenhuma data de cliente nos próximos 14 dias. Anote as datas na tela de{" "}
        <Link href={routes.dashboardCustomers} className="font-semibold text-text underline">
          Clientes
        </Link>{" "}
        para ser lembrado aqui.
      </p>
    );
  }

  return (
    <ul className={listClassName}>
      {dates.map((item) => (
        <li
          key={`${item.customer.id}-${item.label}`}
          className="flex items-center gap-3 px-4 py-2.5 text-body-sm"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">{item.label}</span>
            <span className="text-text-muted">
              {item.customer.name} · {formatDayMonth(item.date)} ·{" "}
              {daysLeftLabel(item.daysLeft).toLowerCase()}
            </span>
          </span>
          <a
            href={whatsappLink(
              whatsappNumber(item.customer.phone),
              reminderMessage(item.customer, store.name, item),
            )}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "sm" }), "shrink-0")}
            aria-label={`Chamar ${item.customer.name} no WhatsApp`}
          >
            <WhatsAppIcon aria-hidden />
            Chamar
          </a>
        </li>
      ))}
      {trade.map((item) => (
        <li key={item.name} className="flex items-center gap-3 px-4 py-2.5 text-body-sm">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">{item.name}</span>
            <span className="truncate text-text-muted">
              {formatDayMonth(item.date)} · {daysLeftLabel(item.daysLeft).toLowerCase()}
            </span>
          </span>
          <Link
            href={routes.dashboardProducts}
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "shrink-0")}
          >
            Preparar a vitrine
          </Link>
        </li>
      ))}
    </ul>
  );
}

type NumberProps = {
  label: string;
  value: string;
  current: number;
  previous: number;
  than: string;
};

function Figure({ label, value, current, previous, than }: NumberProps) {
  const change = changePercent(current, previous);
  const Arrow = change !== null && change < 0 ? ArrowDown : ArrowUp;

  return (
    <div className="flex min-w-0 flex-col gap-1 px-4 py-3">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd className="flex flex-col">
        <span className="text-heading font-semibold tabular-nums">{value}</span>
        <span
          className={cn(
            "flex items-center gap-1 text-caption",
            change === null || change === 0
              ? "text-text-muted"
              : change > 0
                ? "text-success"
                : "text-danger",
          )}
        >
          {change === null ? (
            `Sem vendas ${than} para comparar`
          ) : change === 0 ? (
            `Igual a ${than}`
          ) : (
            <>
              <Arrow className="size-3" aria-hidden />
              {Math.abs(change)}% {change > 0 ? "a mais" : "a menos"} que {than}
            </>
          )}
        </span>
      </dd>
    </div>
  );
}

function Numbers({ sales }: { sales: SalesComparison }) {
  return (
    <dl className="grid divide-y divide-border rounded-lg border border-border bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
      <Figure
        label={`Vendas hoje · ${formatCount(sales.today.count, "pedido", "pedidos")}`}
        value={formatPrice(sales.today.total)}
        current={sales.today.total}
        previous={sales.yesterday.total}
        than="ontem"
      />
      <Figure
        label={`Vendas em 7 dias · ${formatCount(sales.week.count, "pedido", "pedidos")}`}
        value={formatPrice(sales.week.total)}
        current={sales.week.total}
        previous={sales.previousWeek.total}
        than="os 7 dias anteriores"
      />
      <Figure
        label="Ticket médio em 7 dias"
        value={formatPrice(sales.averageTicket)}
        current={sales.averageTicket}
        previous={sales.previousAverageTicket}
        than="os 7 dias anteriores"
      />
    </dl>
  );
}

/** A store that has not sold yet sees what to set up, in order, until it is all done. */
function FirstSteps() {
  const { store, products } = useDashboard();
  const steps = useDashboardStore((state) => state.firstSteps[store.id]);
  const hasDelivery = useDashboardStore((state) => store.id in state.deliveryEdits);
  const hasBrand = useDashboardStore((state) => store.id in state.themeDrafts);
  const markFirstStep = useDashboardStore((state) => state.markFirstStep);

  const address =
    typeof window === "undefined" ? "" : window.location.origin + routes.storefront(store.slug);
  const share = async () => {
    try {
      await navigator.clipboard.writeText(address);
      toast("Link da vitrine copiado");
    } catch {
      toast(`O link da sua vitrine é ${address}`);
    }
    markFirstStep(store.id, "linkShared");
  };

  const items = [
    {
      done: products.length > 0,
      title: "Cadastrar os produtos",
      detail: "Foto, preço e tamanhos do que você vende.",
      action: (
        <Link
          href={routes.dashboardProducts}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Abrir produtos
        </Link>
      ),
    },
    {
      done: hasDelivery,
      title: "Definir a entrega",
      detail: "Taxas por região, horário limite e dias sem entrega.",
      action: (
        <Link
          href={`${routes.dashboardSettings}?aba=entrega`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Definir entrega
        </Link>
      ),
    },
    {
      done: hasBrand,
      title: "Ajustar a marca",
      detail: "Cores e fonte da vitrine com a cara da loja.",
      action: (
        <Link
          href={`${routes.dashboardSettings}?aba=marca`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Ajustar marca
        </Link>
      ),
    },
    {
      done: steps?.storefrontOpened === true,
      title: "Abrir a vitrine",
      detail: "Veja a loja como o cliente vê e faça um pedido de teste.",
      action: (
        <a
          href={routes.storefront(store.slug)}
          target="_blank"
          rel="noreferrer"
          onClick={() => markFirstStep(store.id, "storefrontOpened")}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          Ver a vitrine
        </a>
      ),
    },
    {
      done: steps?.linkShared === true,
      title: "Compartilhar o link",
      detail: "Coloque na bio do Instagram e no status do WhatsApp.",
      action: (
        <Button variant="secondary" size="sm" onClick={() => void share()}>
          Copiar o link
        </Button>
      ),
    },
  ];
  const done = items.filter((item) => item.done).length;
  if (done === items.length) return null;
  const next = items.findIndex((item) => !item.done);

  return (
    <Section title={`Primeiros passos · ${done} de ${items.length}`}>
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
        <Progress value={done} max={items.length} label="Primeiros passos feitos" />
        <ol className="flex flex-col divide-y divide-border">
          {items.map((item, index) => (
            <li key={item.title} className="flex items-center gap-3 py-2.5 text-body-sm">
              {item.done ? (
                <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
              ) : (
                <CircleDashed className="size-5 shrink-0 text-text-muted" aria-hidden />
              )}
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn("font-semibold", item.done && "text-text-muted line-through")}>
                  {item.title}
                  {item.done ? <span className="sr-only"> (feito)</span> : null}
                </span>
                {index === next ? <span className="text-text-muted">{item.detail}</span> : null}
              </span>
              {item.done ? null : <span className="shrink-0">{item.action}</span>}
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}

function SoundToggle() {
  const on = useDashboardStore((state) => state.newOrderSound);
  const setOn = useDashboardStore((state) => state.setNewOrderSound);
  const Icon = on ? Bell : BellOff;

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={on}
      onClick={() => {
        setOn(!on);
        // Playing it once shows what it sounds like and lets the browser play it later.
        if (!on) chime();
      }}
    >
      <Icon aria-hidden />
      {on ? "Som de pedido novo: ligado" : "Som de pedido novo: desligado"}
    </Button>
  );
}

export function Overview() {
  const { orders, today, loading } = useDashboard();
  const now = useNow();
  if (loading || !today || !now) return <Screen title="Início">{null}</Screen>;

  const urgent = mostUrgent(orders);
  const open = orders.filter((order) => order.status !== "delivered").length;

  return (
    <Screen title="Início" description={formatLongDate(today)} actions={<SoundToggle />}>
      {orders.length === 0 ? <FirstSteps /> : null}

      <Section title="Agora">
        {urgent ? (
          <UrgentOrder order={urgent} now={now} />
        ) : (
          <p className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-body-sm">
            <Check className="size-4 text-success" aria-hidden />
            {orders.length === 0
              ? "Nenhum pedido ainda. Os pedidos da vitrine aparecem aqui na hora."
              : "Tudo em dia: nenhum pedido aberto."}
          </p>
        )}
        {open > 0 ? <Queues orders={orders} now={now} today={today} /> : null}
      </Section>

      <Section title="Hoje">
        <Today orders={orders} today={today} />
      </Section>

      <Section
        title="Vender de novo"
        action={
          <Link
            href={`${routes.dashboardCustomers}?filtro=inactive`}
            className="rounded-sm text-body-sm font-semibold underline underline-offset-4 focus-ring"
          >
            Clientes para chamar de volta
          </Link>
        }
      >
        <SellAgain today={today} />
      </Section>

      {orders.length > 0 ? (
        <Section title="Números">
          <Numbers sales={compareSales(orders, today)} />
        </Section>
      ) : null}
    </Screen>
  );
}
