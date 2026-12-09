"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { InsightCard } from "@/design-system/components/insight-card";
import { ItemPhoto } from "@/design-system/components/item-photo";
import {
  BarList,
  ColumnChart,
  SegmentBar,
  SliceLegend,
  StatTile,
} from "@/design-system/components/chart";
import { Segmented } from "@/design-system/components/segmented";
import { commemorativeDatesBetween, upcomingCommemorativeDates } from "@/lib/commemorative-dates";
import {
  formatCount,
  formatDayMonth,
  formatPrice,
  formatPriceTick,
  formatWeekday,
} from "@/lib/format";
import { routes } from "@/lib/routes";

import { analyze, isAnalysisPeriod, type Analysis, type AnalysisPeriod } from "./analysis";
import { useDashboard } from "./dashboard-provider";
import { placedOn, shiftDay, topProductsOf } from "./metrics";
import { Screen, Section } from "./screen";
import { useItemPhoto } from "./use-item-photo";

const periodLabel: Record<AnalysisPeriod, string> = {
  "30": "30 dias",
  "90": "90 dias",
  "365": "12 meses",
};
const weekdayNames = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const weekdayShort = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const monthLong = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];
const monthShort = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const percent = (share: number) => `${Math.round(share * 100)}%`;
const times = (lift: number) => `${lift.toFixed(1).replace(".", ",")}×`;
const orders = (count: number) => formatCount(Math.round(count), "pedido", "pedidos");
/** "do Dia das Mães", "de Finados". */
const of = (name: string) => `${name.startsWith("Dia") ? "do" : "de"} ${name}`;
const decimal = (value: number) => value.toFixed(1).replace(".", ",");

function bucketLabel(analysis: Analysis, from: string): { short: string; long: string } {
  if (analysis.grain === "month") {
    const index = Number(from.slice(5, 7)) - 1;
    return {
      short: monthShort[index] ?? "",
      long: `${monthLong[index] ?? ""} de ${from.slice(0, 4)}`,
    };
  }
  if (analysis.grain === "week") {
    return { short: formatDayMonth(from), long: `Semana de ${formatDayMonth(from)}` };
  }
  return { short: formatDayMonth(from), long: `${formatWeekday(from)}, ${formatDayMonth(from)}` };
}

/** How the store's sales read over a month, a quarter or a year, and what to do about them. */
export function AnalysisScreen() {
  const { orders: all, today, customers } = useDashboard();
  const photoOf = useItemPhoto();
  const params = useSearchParams();
  const router = useRouter();
  const asked = params.get("periodo");
  const period: AnalysisPeriod = isAnalysisPeriod(asked) ? asked : "90";
  const setPeriod = (next: AnalysisPeriod) =>
    router.replace(`${routes.dashboardAnalysis}?periodo=${next}`, { scroll: false });

  const actions = (
    <Segmented
      label="Período"
      value={period}
      onChange={setPeriod}
      options={(Object.keys(periodLabel) as AnalysisPeriod[]).map((value) => ({
        value,
        label: periodLabel[value],
      }))}
    />
  );
  if (!today) return <Screen title="Análise">{null}</Screen>;

  const analysis = analyze(all, today, period);
  const { current, previous } = analysis;
  const length = Number(period);
  const short = analysis.grain === "day";

  // Sales over time, and the best stretch of it.
  const best = [...analysis.buckets].sort((a, b) => b.revenue - a.revenue)[0];
  const bestLabel = best ? bucketLabel(analysis, best.from) : null;

  // When people buy.
  const weekOrders = analysis.weekdays.reduce((sum, day) => sum + day.orders, 0);
  const rankedDays = analysis.weekdays
    .map((day, index) => ({ ...day, index }))
    .sort((a, b) => b.orders - a.orders);
  // The two strongest days, said in calendar order ("quinta e sexta").
  const [first, second] = rankedDays.slice(0, 2).sort((a, b) => a.index - b.index);
  const twoDays = weekOrders > 0 ? (first.orders + second.orders) / weekOrders : 0;
  const quiet = rankedDays.at(-1);
  // The busiest three hours in a row.
  const window = analysis.hours
    .map((_, hour) => ({
      hour,
      sum: analysis.hours.slice(hour, hour + 3).reduce((a, b) => a + b, 0),
    }))
    .slice(0, 22)
    .sort((a, b) => b.sum - a.sum)[0];
  const placedCount = analysis.hours.reduce((a, b) => a + b, 0);

  // Commemorative dates: how much they lifted sales, and what the next one asks for.
  const topOccasion = analysis.occasions[0];
  const next = upcomingCommemorativeDates(today, 1)[0];
  const lastTime = next
    ? commemorativeDatesBetween(shiftDay(today, -400), shiftDay(today, -1)).findLast(
        (date) => date.name === next.name,
      )
    : undefined;
  const lastWeek = lastTime
    ? all.filter((order) => {
        const day = placedOn(order);
        return day >= shiftDay(lastTime.date, -6) && day <= lastTime.date && !order.cancelled;
      })
    : [];
  const lastRevenue = lastWeek.reduce((sum, order) => sum + order.total, 0);

  // Deliveries.
  const outgoing = analysis.fulfillment.deliveries + analysis.fulfillment.pickups;
  const busiestWindow = analysis.windows[0];
  const perDay = analysis.fulfillment.deliveries / length;
  const topCourier = analysis.couriers[0];

  // Where and who.
  const hood = analysis.neighborhoods[0];
  const hoodRevenue = analysis.neighborhoods.reduce((sum, row) => sum + row.revenue, 0);
  const customerId = (phone: string) =>
    customers.find((customer) => customer.phone.replace(/\D/g, "") === phone)?.id;
  const { storefront, whatsapp } = analysis.channels;
  const siteShare = current.orders > 0 ? storefront.orders / current.orders : 0;
  const products = topProductsOf(all, today, length, 5);

  return (
    <Screen
      title="Análise"
      description={`${formatDayMonth(analysis.from)} a ${formatDayMonth(today)}${previous ? `, comparado com os ${periodLabel[period]} antes` : ""}`}
      actions={actions}
    >
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Faturamento"
          value={formatPrice(current.revenue)}
          current={current.revenue}
          previous={previous?.revenue}
        />
        <StatTile
          label="Pedidos"
          value={String(current.orders)}
          current={current.orders}
          previous={previous?.orders}
        />
        <StatTile
          label="Ticket médio"
          value={formatPrice(current.ticket)}
          current={current.ticket}
          previous={previous?.ticket}
        />
        <StatTile
          label="Clientes que voltaram"
          value={percent(current.returning)}
          current={Math.round(current.returning * 100)}
          previous={previous ? Math.round(previous.returning * 100) : undefined}
          hint="dos pedidos"
        />
      </dl>

      <Section title="Vendas">
        <InsightCard
          title={
            short
              ? "Vendas por dia"
              : analysis.grain === "week"
                ? "Vendas por semana"
                : "Vendas por mês"
          }
          insight={
            best && bestLabel && best.revenue > 0
              ? `${bestLabel.long[0].toUpperCase()}${bestLabel.long.slice(1)} foi o melhor ${short ? "dia" : analysis.grain === "week" ? "período" : "mês"}: ${formatPrice(best.revenue)} em ${orders(best.orders)}.`
              : null
          }
        >
          <ColumnChart
            label="Vendas no período, em reais"
            series={[{ key: "revenue", label: "Vendas", color: "chart-1" }]}
            rows={analysis.buckets.map((bucket) => {
              const label = bucketLabel(analysis, bucket.from);
              return {
                key: bucket.key,
                label: label.short,
                detail: `${label.long} · ${orders(bucket.orders)}`,
                values: { revenue: bucket.revenue },
              };
            })}
            format={formatPrice}
            formatTick={formatPriceTick}
            labelEvery={short ? 5 : analysis.grain === "week" ? 2 : 1}
          />
        </InsightCard>
      </Section>

      <Section title="Quando vendem">
        <div className="grid gap-3 lg:grid-cols-2">
          <InsightCard
            title="Pedidos por dia da semana"
            insight={
              weekOrders > 0
                ? `${weekdayNames[first.index][0].toUpperCase()}${weekdayNames[first.index].slice(1)} e ${weekdayNames[second.index]} somam ${percent(twoDays)} dos pedidos. ${quiet ? `${weekdayNames[quiet.index][0].toUpperCase()}${weekdayNames[quiet.index].slice(1)} é o dia mais calmo.` : ""}`
                : null
            }
          >
            <ColumnChart
              label="Média de pedidos em cada dia da semana"
              series={[{ key: "orders", label: "Pedidos por dia", color: "chart-2" }]}
              rows={analysis.weekdays.map((day, index) => ({
                key: String(index),
                label: weekdayShort[index],
                detail: `${weekdayNames[index]} · ${decimal(day.orders)} pedidos em média, ${formatPrice(Math.round(day.revenue))}`,
                values: { orders: day.orders },
              }))}
              format={(value) => `${decimal(value)} pedidos`}
              formatTick={(value) => decimal(value)}
            />
            <p className="text-caption text-text-muted">
              Use para a compra de flores e a escala: reforce antes dos dias fortes.
            </p>
          </InsightCard>
          <InsightCard
            title="Hora em que os pedidos chegam"
            insight={
              placedCount > 0 && window
                ? `Das ${window.hour}h às ${window.hour + 3}h chegam ${percent(window.sum / placedCount)} dos pedidos.`
                : null
            }
          >
            <ColumnChart
              label="Pedidos por hora do dia"
              series={[{ key: "orders", label: "Pedidos", color: "chart-3" }]}
              rows={analysis.hours.slice(7, 23).map((count, offset) => ({
                key: String(offset + 7),
                label: `${offset + 7}h`,
                detail: `Das ${offset + 7}h às ${offset + 8}h`,
                values: { orders: count },
              }))}
              format={(value) => orders(value)}
              formatTick={(value) => String(Math.round(value))}
              labelEvery={3}
            />
            <p className="text-caption text-text-muted">
              É quando vale ter alguém respondendo o WhatsApp e quando postar.
            </p>
          </InsightCard>
        </div>
      </Section>

      <Section title="Datas que mais vendem">
        <div className="grid gap-3 lg:grid-cols-2">
          <InsightCard
            title="Datas comemorativas"
            insight={
              topOccasion && topOccasion.lift >= 1.3
                ? `A semana ${of(topOccasion.name)} vendeu ${times(topOccasion.lift)} uma semana comum.`
                : topOccasion
                  ? "Nenhuma data do período vendeu bem acima de uma semana comum."
                  : `Nenhuma data comemorativa nos últimos ${periodLabel[period]}. Veja 12 meses.`
            }
          >
            {analysis.occasions.length > 0 ? (
              <ul className="flex flex-col divide-y divide-border text-body-sm">
                {analysis.occasions.map((occasion) => (
                  <li
                    key={occasion.date}
                    className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2"
                  >
                    <span className="flex-1 max-sm:basis-full">
                      {occasion.name}
                      <span className="text-text-muted"> · {formatDayMonth(occasion.date)}</span>
                    </span>
                    <span className="text-text-muted tabular-nums">{orders(occasion.orders)}</span>
                    <span className="w-24 text-right tabular-nums">
                      {formatPrice(occasion.revenue)}
                    </span>
                    <span className="w-14 text-right font-semibold tabular-nums">
                      {times(occasion.lift)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {next ? (
              <p className="rounded-md bg-surface-sunken px-3 py-2 text-body-sm">
                Próxima: <strong className="font-semibold">{next.name}</strong> em{" "}
                {formatCount(next.daysLeft, "dia", "dias")}.
                {lastRevenue > 0
                  ? ` No ano passado, a semana rendeu ${formatPrice(lastRevenue)} em ${orders(lastWeek.length)}.`
                  : ""}
              </p>
            ) : null}
          </InsightCard>
          <InsightCard
            title="Dias de maior venda"
            insight={
              analysis.peakDays[0]
                ? `O melhor dia foi ${formatWeekday(analysis.peakDays[0].day)}, ${formatDayMonth(analysis.peakDays[0].day)}${analysis.peakDays[0].occasion ? `, perto ${of(analysis.peakDays[0].occasion)}` : ""}.`
                : null
            }
          >
            <BarList
              label="Dias de maior venda no período"
              color="chart-1"
              format={formatPrice}
              rows={analysis.peakDays.map((day) => ({
                label: `${formatWeekday(day.day)}, ${formatDayMonth(day.day)}`,
                value: day.revenue,
                detail: day.occasion
                  ? `${orders(day.orders)} · ${day.occasion}`
                  : orders(day.orders),
              }))}
              empty="Nenhuma venda no período."
            />
          </InsightCard>
        </div>
      </Section>

      <Section title="Entregas">
        <InsightCard
          title={
            short
              ? "Entregas por dia"
              : analysis.grain === "week"
                ? "Entregas por semana"
                : "Entregas por mês"
          }
          insight={
            outgoing > 0
              ? `${formatCount(analysis.fulfillment.deliveries, "entrega", "entregas")}, ${decimal(perDay)} por dia em média. ${percent(analysis.fulfillment.pickups / outgoing)} retiram na loja.`
              : null
          }
        >
          <ColumnChart
            label="Entregas e retiradas no período"
            series={[
              { key: "deliveries", label: "Entregas", color: "chart-1" },
              { key: "pickups", label: "Retiradas", color: "chart-3" },
            ]}
            rows={analysis.buckets.map((bucket) => {
              const label = bucketLabel(analysis, bucket.from);
              return {
                key: bucket.key,
                label: label.short,
                detail: label.long,
                values: { deliveries: bucket.deliveries, pickups: bucket.pickups },
              };
            })}
            format={(value) => String(value)}
            labelEvery={short ? 5 : analysis.grain === "week" ? 2 : 1}
          />
        </InsightCard>
        <div className="grid gap-3 lg:grid-cols-3">
          <InsightCard
            title="Bairros"
            className="lg:col-span-2"
            insight={
              hood && hoodRevenue > 0
                ? `${hood.label} traz ${percent(hood.revenue / hoodRevenue)} do faturamento das entregas, com ticket de ${formatPrice(Math.round(hood.revenue / hood.orders))}.`
                : null
            }
          >
            <BarList
              label="Faturamento por bairro"
              color="chart-1"
              format={formatPrice}
              rows={analysis.neighborhoods.slice(0, 6).map((row) => ({
                label: row.label,
                value: row.revenue,
                detail: `${orders(row.orders)} · ticket ${formatPrice(Math.round(row.revenue / row.orders))}`,
              }))}
              empty="Nenhuma entrega no período."
            />
          </InsightCard>
          <InsightCard
            title="Entregadores"
            insight={
              topCourier
                ? `${topCourier.label} fez ${percent(topCourier.orders / Math.max(analysis.fulfillment.deliveries, 1))} das entregas.`
                : "Anote o entregador em Entregas para ver quem leva mais."
            }
          >
            <BarList
              label="Entregas por entregador"
              color="chart-2"
              format={(value) => formatCount(value, "entrega", "entregas")}
              rows={analysis.couriers.map((row) => ({ label: row.label, value: row.orders }))}
              empty="Nenhum entregador anotado."
            />
            {busiestWindow ? (
              <div className="flex flex-col gap-2 border-t border-border pt-3">
                <p className="text-caption text-text-muted">Por horário de entrega</p>
                <SegmentBar
                  label="Entregas por horário"
                  thin
                  slices={analysis.windows.map((row, index) => ({
                    key: row.key,
                    label: row.label,
                    value: row.orders,
                    color: (["chart-1", "chart-2", "chart-3"] as const)[index % 3],
                  }))}
                  format={(value) => String(value)}
                />
                <SliceLegend
                  slices={analysis.windows.map((row, index) => ({
                    key: row.key,
                    label: row.label,
                    value: row.orders,
                    color: (["chart-1", "chart-2", "chart-3"] as const)[index % 3],
                  }))}
                  format={(value) => formatCount(value, "entrega", "entregas")}
                />
              </div>
            ) : null}
          </InsightCard>
        </div>
      </Section>

      <Section title="Quem compra e o quê">
        <div className="grid gap-3 lg:grid-cols-2">
          <InsightCard
            title="Clientes que mais compram"
            insight={
              analysis.customers.length > 0
                ? `Os ${analysis.customers.length} melhores clientes trouxeram ${percent(analysis.topShare)} do faturamento. Cuide bem deles.`
                : null
            }
          >
            {analysis.customers.length > 0 ? (
              <ol className="flex flex-col divide-y divide-border text-body-sm">
                {analysis.customers.map((row, index) => {
                  const id = customerId(row.key);
                  const name = id ? (
                    <Link
                      href={`${routes.dashboardCustomers}?cliente=${id}`}
                      className="rounded-sm font-medium underline-offset-4 focus-ring hover:underline"
                    >
                      {row.label}
                    </Link>
                  ) : (
                    <span className="font-medium">{row.label}</span>
                  );
                  return (
                    <li key={row.key} className="flex items-center gap-3 py-2">
                      <span className="w-4 text-caption text-text-muted tabular-nums">
                        {index + 1}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        {name}
                        <span className="text-caption text-text-muted">
                          {orders(row.orders)} · última compra {formatDayMonth(row.lastDay)}
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums">{formatPrice(row.revenue)}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="text-body-sm text-text-muted">Nenhuma venda no período.</p>
            )}
          </InsightCard>
          <InsightCard
            title="Produtos mais vendidos"
            insight={
              products[0]
                ? `${products[0].name} lidera com ${formatCount(products[0].count, "venda", "vendas")}.`
                : null
            }
          >
            <BarList
              label="Produtos mais vendidos no período"
              color="chart-1"
              format={(count) => formatCount(count, "vendido", "vendidos")}
              rows={products.map((row) => ({
                label: row.name,
                value: row.count,
                detail: formatPrice(row.total),
                leading: <ItemPhoto image={photoOf(row.productId)} size="sm" />,
              }))}
              empty="Nenhuma venda no período."
            />
          </InsightCard>
        </div>
        <InsightCard
          title="De onde vêm os pedidos"
          insight={
            current.orders > 0
              ? `${percent(siteShare)} dos pedidos vieram pela vitrine. O resto chegou pelo WhatsApp.`
              : null
          }
        >
          <SegmentBar
            label="Pedidos por canal"
            slices={[
              { key: "storefront", label: "Vitrine", value: storefront.revenue, color: "chart-1" },
              { key: "whatsapp", label: "WhatsApp", value: whatsapp.revenue, color: "chart-2" },
            ]}
            format={formatPrice}
          />
          <SliceLegend
            slices={[
              {
                key: "storefront",
                label: `Vitrine · ${orders(storefront.orders)}`,
                value: storefront.revenue,
                color: "chart-1",
              },
              {
                key: "whatsapp",
                label: `WhatsApp · ${orders(whatsapp.orders)}`,
                value: whatsapp.revenue,
                color: "chart-2",
              },
            ]}
            format={formatPrice}
          />
        </InsightCard>
      </Section>
    </Screen>
  );
}
