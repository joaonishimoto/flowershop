"use client";

import { CalendarHeart, ChevronRight } from "lucide-react";
import Link from "next/link";

import { orderStatuses, orderStatusLabel } from "@/data/schemas/order";
import { EmptyState } from "@/design-system/components/empty-state";
import { cn } from "@/lib/cn";
import { upcomingCommemorativeDates } from "@/lib/commemorative-dates";
import {
  formatCount,
  formatDayMonth,
  formatLongDate,
  formatPrice,
  formatWeekday,
} from "@/lib/format";
import { routes } from "@/lib/routes";

import { useDashboard } from "./dashboard-provider";
import { salesByDay, summarize, upcomingCustomerDates, type DaySales } from "./metrics";
import { Screen, Section } from "./screen";

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-surface p-4">
      <span className="text-body-sm text-text-muted">{label}</span>
      <span className="truncate text-title font-semibold tabular-nums">{value}</span>
      <span className="truncate text-caption text-text-muted">{detail}</span>
    </div>
  );
}

/** Sales per day. Each bar carries its value, so the chart reads without hovering. */
function WeekChart({ days, today }: { days: DaySales[]; today: string }) {
  const max = Math.max(...days.map((day) => day.total), 1);

  return (
    <ol className="grid h-(--c-chart-height) grid-cols-7 items-end gap-2 rounded-lg border border-border bg-surface p-4 sm:gap-4">
      {days.map((day) => (
        <li key={day.day} className="flex h-full min-w-0 flex-col items-center justify-end gap-1">
          <span className="hidden text-caption text-text-muted tabular-nums sm:block">
            {day.total > 0 ? formatPrice(day.total).replace(/,\d+$/, "") : ""}
          </span>
          <span
            className={cn(
              "w-full rounded-sm",
              day.day === today ? "bg-brand" : "bg-border-strong",
              day.total === 0 && "min-h-px",
            )}
            style={{ height: `${Math.round((day.total / max) * 100)}%` }}
          />
          <span
            className={cn(
              "text-caption",
              day.day === today ? "font-semibold text-text" : "text-text-muted",
            )}
          >
            {formatWeekday(day.day)}
          </span>
          <span className="sr-only">
            {formatDayMonth(day.day)}: {formatPrice(day.total)} em{" "}
            {formatCount(day.count, "pedido", "pedidos")}
          </span>
        </li>
      ))}
    </ol>
  );
}

const daysLeftLabel = (days: number) =>
  days === 0 ? "Hoje" : days === 1 ? "Amanhã" : `Em ${days} dias`;

export function Overview() {
  const { orders, customers, today, loading } = useDashboard();
  if (loading || !today) return <Screen title="Visão geral">{null}</Screen>;

  const summary = summarize(orders, today);
  const week = salesByDay(orders, today, 7);
  const dates = [
    ...upcomingCommemorativeDates(today, 3).map((item) => ({
      key: item.name,
      title: item.name,
      detail: formatDayMonth(item.date),
      daysLeft: item.daysLeft,
    })),
    ...upcomingCustomerDates(customers, today, 30).map((item) => ({
      key: `${item.customer.id}-${item.label}`,
      title: item.label,
      detail: `${item.customer.name} · ${formatDayMonth(item.date)}`,
      daysLeft: item.daysLeft,
    })),
  ].sort((a, b) => a.daysLeft - b.daysLeft);

  return (
    <Screen title="Visão geral" description={formatLongDate(today)}>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Vendas hoje"
          value={formatPrice(summary.todayTotal)}
          detail={formatCount(summary.todayCount, "pedido", "pedidos")}
        />
        <Stat
          label="Vendas em 7 dias"
          value={formatPrice(summary.weekTotal)}
          detail={formatCount(summary.weekCount, "pedido", "pedidos")}
        />
        <Stat
          label="Ticket médio"
          value={formatPrice(summary.averageTicket)}
          detail="Últimos 7 dias"
        />
        <Stat
          label="Para entregar hoje"
          value={String(summary.dueToday)}
          detail={`Já entregues: ${summary.byStatus.delivered}`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title="Vendas por dia" className="lg:col-span-2">
          <WeekChart days={week} today={today} />
        </Section>

        <Section title="Pedidos por etapa">
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {orderStatuses.map((status) => (
              <li key={status}>
                <Link
                  href={routes.dashboardOrders}
                  className="flex items-center gap-2 px-4 py-2 text-body-sm focus-ring transition-colors duration-fast hover:bg-surface-sunken"
                >
                  <span className="flex-1">
                    {orderStatusLabel[status]}
                    {status === "delivered" ? " hoje" : ""}
                  </span>
                  <span className="font-semibold tabular-nums">{summary.byStatus[status]}</span>
                  <ChevronRight className="size-4 text-text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      <Section title="Próximas datas">
        {dates.length === 0 ? (
          <EmptyState
            icon={CalendarHeart}
            title="Nenhuma data nos próximos dias"
            description="As datas comemorativas e as datas importantes dos clientes aparecem aqui."
          />
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
            {dates.map((item) => (
              <li key={item.key} className="flex items-center gap-3 px-4 py-2 text-body-sm">
                <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:gap-2">
                  <span className="truncate font-semibold">{item.title}</span>
                  <span className="truncate text-text-muted">{item.detail}</span>
                </span>
                <span className="shrink-0 text-text-muted tabular-nums">
                  {daysLeftLabel(item.daysLeft)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </Screen>
  );
}
