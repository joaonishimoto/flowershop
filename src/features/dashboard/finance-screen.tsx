"use client";

import { Download, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";

import { Button } from "@/design-system/components/button";
import {
  BarList,
  changeOf,
  ColumnChart,
  SegmentBar,
  SliceLegend,
  StatTile,
} from "@/design-system/components/chart";
import { Segmented } from "@/design-system/components/segmented";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import {
  formatCount,
  formatDayMonth,
  formatDayNumber,
  formatPrice,
  formatWeekday,
} from "@/lib/format";

import { MonthSummary } from "./cash-month";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { financePeriod, methodSlices } from "./finance";
import { ordersCsv, placedOn, shiftDay } from "./metrics";
import { Screen, Section } from "./screen";

const periods = { "7": 7, "14": 14, "30": 30 } as const;
type PeriodKey = keyof typeof periods;
const methodColor = { pix: "chart-1", card: "chart-2", cash: "chart-3" } as const;

/** Axis value in whole reais, shortened past a thousand: 800, 1,5 mil. */
function formatTick(cents: number): string {
  const reais = cents / 100;
  if (reais >= 1000) {
    return `${(reais / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
  }
  return reais.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}

export function FinanceScreen() {
  const { orders, today, store } = useDashboard();
  const entries = useDashboardStore((state) => state.cashEntries);
  const [periodKey, setPeriodKey] = useState<PeriodKey>("7");
  const length = periods[periodKey];

  const own = entries.filter((entry) => entry.storeId === store.id);
  const period = today ? financePeriod(orders, own, today, length) : null;

  const download = () => {
    if (!today) return;
    const from = shiftDay(today, -(length - 1));
    const inPeriod = orders
      .filter((order) => placedOn(order) >= from && placedOn(order) <= today)
      .sort((a, b) => a.number - b.number);
    const file = new Blob([`﻿${ordersCsv(inPeriod)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `financeiro-${store.slug}-${from}-a-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast(`Planilha dos últimos ${length} dias baixada`);
  };

  const actions = (
    <div className="flex flex-wrap gap-2">
      <Segmented
        label="Período"
        value={periodKey}
        onChange={setPeriodKey}
        options={[
          { value: "7", label: "7 dias" },
          { value: "14", label: "14 dias" },
          { value: "30", label: "30 dias" },
        ]}
      />
      <Button variant="secondary" onClick={download} aria-label="Baixar o período em planilha">
        <Download aria-hidden />
        <span className="max-sm:hidden">Baixar</span>
      </Button>
    </div>
  );

  if (!period) return <Screen title="Financeiro">{null}</Screen>;

  const { current, previous } = period;
  const change = changeOf(current.result, previous.result);
  const Trend = change?.trend === "down" ? TrendingDown : TrendingUp;
  const slices = methodSlices(period.byMethod).map((slice) => ({
    ...slice,
    color: methodColor[slice.key],
  }));
  const short = length <= 7;

  return (
    <Screen
      title="Financeiro"
      description={`${formatDayMonth(period.days[0]?.day ?? today)} a ${formatDayMonth(today)}, comparado com os ${length} dias antes`}
      actions={actions}
    >
      <section
        aria-label="Resultado"
        className="relative flex flex-col gap-2 overflow-hidden rounded-lg border border-border bg-surface p-(--c-card-padding)"
      >
        <span aria-hidden className="absolute inset-x-0 top-0 flex h-1">
          <span className="bg-money-in" style={{ flexGrow: Math.max(current.received, 1) }} />
          <span className="bg-money-out" style={{ flexGrow: current.spent }} />
        </span>
        <p className="text-body-sm text-text-muted">Resultado do período</p>
        <div className="flex flex-wrap items-end gap-3">
          <p className="tracking-tight text-(length:--c-hero-figure-size) leading-none font-semibold">
            {formatPrice(current.result)}
          </p>
          {change ? (
            <span
              className={cn(
                "mb-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-body-sm font-semibold",
                change.trend === "flat"
                  ? "bg-surface-sunken text-text-muted"
                  : change.trend === "up"
                    ? "bg-success-subtle text-success"
                    : "bg-danger-subtle text-danger",
              )}
            >
              <Trend className="size-4" aria-hidden />
              {change.text}
            </span>
          ) : null}
        </div>
        <p className="text-body-sm text-text-muted">
          Entraram {formatPrice(current.received)} e saíram {formatPrice(current.spent)} nos últimos{" "}
          {length} dias.
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Recebido"
          value={formatPrice(current.received)}
          current={current.received}
          previous={previous.received}
          mark="money-in"
        />
        <StatTile
          label="Saídas"
          value={formatPrice(current.spent)}
          current={current.spent}
          previous={previous.spent}
          goodWhen="down"
          mark="money-out"
        />
        <StatTile
          label="Ticket médio"
          value={formatPrice(current.ticket)}
          current={current.ticket}
          previous={previous.ticket}
        />
        <StatTile
          label="Pedidos pagos"
          value={String(current.orders)}
          current={current.orders}
          previous={previous.orders}
        />
      </dl>

      <Section title="Entradas e saídas por dia">
        <div className="rounded-lg border border-border bg-surface p-4">
          <ColumnChart
            label="Entradas e saídas por dia, em reais"
            series={[
              { key: "received", label: "Entradas", color: "money-in" },
              { key: "spent", label: "Saídas", color: "money-out" },
            ]}
            rows={period.days.map((day) => ({
              key: day.day,
              label: short ? formatWeekday(day.day) : formatDayNumber(day.day),
              detail: `${formatWeekday(day.day)}, ${formatDayMonth(day.day)}`,
              values: { received: day.received, spent: day.spent },
            }))}
            format={formatPrice}
            formatTick={formatTick}
            labelEvery={length > 14 ? 5 : length > 7 ? 2 : 1}
          />
        </div>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Por forma de pagamento">
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <SegmentBar
              label="Recebido por forma de pagamento"
              slices={slices}
              format={formatPrice}
            />
            <SliceLegend slices={slices} format={formatPrice} />
          </div>
        </Section>
        <Section title="Mais vendidos">
          <div className="rounded-lg border border-border bg-surface p-4">
            <BarList
              label="Produtos que mais renderam no período"
              color="money-in"
              format={formatPrice}
              rows={period.topProducts.map((row) => ({
                label: row.label,
                value: row.total,
                detail: formatCount(row.count, "vendido", "vendidos"),
              }))}
              empty="Nenhuma venda paga no período."
            />
          </div>
        </Section>
        <Section title="Para onde foi o dinheiro">
          <div className="rounded-lg border border-border bg-surface p-4">
            <BarList
              label="Maiores saídas do período"
              color="money-out"
              format={formatPrice}
              rows={period.expenses.map((row) => ({
                label: row.label,
                value: row.total,
                detail: formatCount(row.count, "vez", "vezes"),
              }))}
              empty="Nenhuma saída registrada no caixa neste período."
            />
          </div>
        </Section>
        <MonthSummary />
      </div>
    </Screen>
  );
}
