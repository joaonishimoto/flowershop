"use client";

import { ArrowDown, ArrowUp, Bell, BellOff, Check, CircleCheck, CircleDashed } from "lucide-react";
import Link from "next/link";

import type { Order } from "@/data/schemas/order";
import { Button, buttonVariants } from "@/design-system/components/button";
import { BarList, ColumnChart } from "@/design-system/components/chart";
import { Progress } from "@/design-system/components/progress";
import { CountCard } from "@/design-system/components/count-card";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import {
  formatCount,
  formatDayMonth,
  formatLongDate,
  formatPrice,
  formatPriceTick,
  formatWeekday,
} from "@/lib/format";
import { routes } from "@/lib/routes";
import { useNow } from "@/lib/use-now";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import {
  changePercent,
  compareSales,
  salesByDay,
  topProductsOf,
  type SalesComparison,
} from "./metrics";
import { chime } from "./new-order-alert";
import { countQueues, queueLabel, queues } from "./order-queue";
import { Screen, Section } from "./screen";

/** What asks for action, each count a door to the list already filtered. */
function Queues({ orders, now, today }: { orders: Order[]; now: Date; today: string }) {
  const counts = countQueues(orders, now, today);

  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {queues.map((queue) => {
        const count = counts[queue];
        return (
          <li key={queue} className="flex last:col-span-2 sm:last:col-span-1">
            <CountCard
              count={count}
              label={queueLabel[queue]}
              tone={queue === "atrasados" ? "danger" : queue === "novos" ? "accent" : "neutral"}
              href={`${routes.dashboardOrders}?${queue === "atrasados" || queue === "a-pagar" ? "filtro" : "fila"}=${queue}`}
            />
          </li>
        );
      })}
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

/** The last seven days at a glance: sales per day and what sold most. */
function Week({ orders, today }: { orders: Order[]; today: string }) {
  const days = salesByDay(orders, today, 7);
  const top = topProductsOf(orders, today, 7);
  return (
    <div className="grid gap-3 lg:grid-cols-5">
      <div className="rounded-lg border border-border bg-surface p-4 lg:col-span-3">
        <ColumnChart
          label="Vendas por dia nos últimos 7 dias, em reais"
          series={[{ key: "total", label: "Vendas", color: "chart-1" }]}
          rows={days.map((day) => ({
            key: day.day,
            label: day.day === today ? "Hoje" : formatWeekday(day.day),
            detail: `${formatWeekday(day.day)}, ${formatDayMonth(day.day)} · ${formatCount(day.count, "pedido", "pedidos")}`,
            values: { total: day.total },
          }))}
          format={formatPrice}
          formatTick={formatPriceTick}
        />
      </div>
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 lg:col-span-2">
        <h3 className="text-body-sm font-semibold text-text-muted">Mais vendidos</h3>
        <BarList
          label="Produtos mais vendidos nos últimos 7 dias"
          color="chart-1"
          format={(count) => formatCount(count, "vendido", "vendidos")}
          rows={top.map((row) => ({
            label: row.name,
            value: row.count,
            detail: formatPrice(row.total),
          }))}
          empty="Nenhuma venda nos últimos 7 dias."
        />
      </div>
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

  const label = on ? "Som de pedido novo: ligado" : "Som de pedido novo: desligado";

  return (
    <Button
      variant="ghost"
      // Only the bell: the words stay in the hint and for screen readers.
      className={cn("w-(--c-control-height-md) px-0", on ? "text-brand-text" : "text-text-muted")}
      aria-pressed={on}
      aria-label={label}
      title={label}
      onClick={() => {
        setOn(!on);
        // Playing it once shows what it sounds like and lets the browser play it later.
        if (!on) chime();
        toast(on ? "Som de pedido novo desligado" : "Som de pedido novo ligado");
      }}
    >
      <Icon aria-hidden />
    </Button>
  );
}

/** A warm hello above the title, by the time of day. */
function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function Overview() {
  const { orders, today, loading } = useDashboard();
  const now = useNow();
  if (loading || !today || !now) return <Screen title="Início">{null}</Screen>;

  const open = orders.filter((order) => order.status !== "delivered").length;

  return (
    <Screen
      title="Início"
      eyebrow={greeting(now)}
      description={formatLongDate(today)}
      actions={<SoundToggle />}
    >
      {orders.length === 0 ? <FirstSteps /> : null}

      <Section title="Agora">
        {open === 0 ? (
          <p className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-body-sm">
            <Check className="size-4 text-success" aria-hidden />
            {orders.length === 0
              ? "Nenhum pedido ainda. Os pedidos da vitrine aparecem aqui na hora."
              : "Tudo em dia: nenhum pedido aberto."}
          </p>
        ) : null}
        {open > 0 ? <Queues orders={orders} now={now} today={today} /> : null}
      </Section>

      {orders.length > 0 ? (
        <Section title="Números">
          <Numbers sales={compareSales(orders, today)} />
        </Section>
      ) : null}

      {orders.length > 0 ? (
        <Section title="Últimos 7 dias">
          <Week orders={orders} today={today} />
        </Section>
      ) : null}
    </Screen>
  );
}
