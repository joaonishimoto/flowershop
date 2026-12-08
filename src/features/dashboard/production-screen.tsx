"use client";

import { Check, MessageSquareText, Printer, Scissors, Store, Truck } from "lucide-react";
import { useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { printSheet } from "@/features/print/print-host";
import { formatCount, formatLongDate } from "@/lib/format";
import { byDeadline } from "@/lib/order-deadline";
import { useNow } from "@/lib/use-now";

import { useDashboard } from "./dashboard-provider";
import { DayToggle, type WhichDay } from "./day-toggle";
import { Deadline } from "./deadline";
import { shiftDay } from "./metrics";
import { useMoveOrder } from "./order-actions";
import { CardSheet, ProductionSheet } from "./print-sheets";
import { Section } from "./screen";
import { useItemPhoto } from "./use-item-photo";

/** Orders still on the bench are "to do"; anything from ready on is done here. */
const isMade = (order: Order) => order.status !== "new" && order.status !== "in_production";

const itemKey = (item: Order["items"][number]) =>
  item.variant ? `${item.name} · ${item.variant}` : item.name;

/** What to cut and assemble for a set of orders, summed by product. */
function tally(orders: Order[]): [name: string, quantity: number, productId: string][] {
  const sums = new Map<string, [quantity: number, productId: string]>();
  for (const order of orders) {
    for (const item of order.items) {
      const key = itemKey(item);
      sums.set(key, [(sums.get(key)?.[0] ?? 0) + item.quantity, item.productId]);
    }
  }
  return [...sums]
    .map(([name, [quantity, productId]]): [string, number, string] => [name, quantity, productId])
    .sort((a, b) => b[1] - a[1]);
}

function Items({ order, big }: { order: Order; big?: boolean }) {
  const photoOf = useItemPhoto();
  return (
    <ul
      className={
        big ? "flex flex-col gap-3 text-title font-semibold" : "flex flex-col gap-2 font-semibold"
      }
    >
      {order.items.map((item) => (
        <li key={`${item.productId}-${item.variant}`} className="flex items-center gap-3">
          <ItemPhoto image={photoOf(item.productId)} size={big ? "lg" : "sm"} />
          <span className="min-w-0">
            <span className="tabular-nums">{item.quantity}×</span> {item.name}
            {item.variant ? (
              <span
                className={
                  big
                    ? "block text-heading font-normal text-text-muted"
                    : "font-normal text-text-muted"
                }
              >
                {big ? item.variant : ` · ${item.variant}`}
              </span>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

function PrintButtons({ order }: { order: Order }) {
  return (
    <>
      <Button variant="secondary" onClick={() => printSheet(<ProductionSheet order={order} />)}>
        <Printer aria-hidden />
        Ficha
      </Button>
      {order.cardMessage ? (
        <Button variant="secondary" onClick={() => printSheet(<CardSheet order={order} />)}>
          <Printer aria-hidden />
          Cartão
        </Button>
      ) : null}
    </>
  );
}

/** The order to make now, in letters that read from across the bench. */
function OnTheBench({ order, now }: { order: Order; now: Date }) {
  const move = useMoveOrder();
  const pickup = order.fulfillment === "pickup";
  const Way = pickup ? Store : Truck;

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border-strong bg-surface p-4 sm:p-6">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Deadline order={order} now={now} className="text-body" />
        <span className="font-mono text-body-sm text-text-muted">Nº {order.number}</span>
        <span className="flex items-center gap-1.5 text-body-sm text-text-muted">
          <Way className="size-4" aria-hidden />
          {order.recipientName} · {pickup ? "retira na loja" : order.neighborhood}
        </span>
      </header>
      <Items order={order} big />
      {order.cardMessage ? (
        <p className="flex gap-2 rounded-md bg-surface-sunken p-3 text-heading">
          <MessageSquareText className="mt-1 size-5 shrink-0 text-text-muted" aria-hidden />
          <span className="flex flex-col">
            <span className="sr-only">Cartão: </span>
            <span className="whitespace-pre-line">{order.cardMessage}</span>
            <span className="text-body-sm text-text-muted">
              {order.anonymous ? "Sem assinatura" : `Assinado por ${order.buyerName}`}
            </span>
          </span>
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          size="lg"
          className="w-full sm:w-auto sm:flex-1"
          onClick={() => move(order, "ready")}
        >
          <Check aria-hidden />
          Marcar como pronto
        </Button>
        <PrintButtons order={order} />
      </div>
    </article>
  );
}

function QueueRow({ order, now }: { order: Order; now: Date }) {
  const move = useMoveOrder();
  const made = isMade(order);

  return (
    <li className="flex items-center gap-3 px-4 py-3 text-body-sm">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex flex-wrap items-center gap-x-2 text-text-muted">
          {made ? null : <Deadline order={order} now={now} />}
          <span className="font-mono text-caption">Nº {order.number}</span>
          {order.cardMessage ? (
            <span className="flex items-center gap-1 text-caption">
              <MessageSquareText className="size-3.5" aria-hidden />
              Cartão
            </span>
          ) : null}
        </p>
        <div className={made ? "text-text-muted line-through" : undefined}>
          <Items order={order} />
        </div>
      </div>
      {made ? (
        <span className="flex shrink-0 items-center gap-1 font-semibold text-success">
          <Check className="size-4" aria-hidden />
          Pronto
        </span>
      ) : (
        <Button
          variant="secondary"
          className="shrink-0"
          aria-label={`Marcar o pedido ${order.number} como pronto`}
          onClick={() => move(order, "ready")}
        >
          <Check aria-hidden />
          Pronto
        </Button>
      )}
    </li>
  );
}

/** The bench: what to make now, what comes next and what the day adds up to. A view inside Pedidos. */
export function Bench() {
  const { orders, today, delivery } = useDashboard();
  const photoOf = useItemPhoto();
  const now = useNow();
  const [which, setWhich] = useState<WhichDay>("today");
  if (!now || !today) return null;

  const day = which === "today" ? today : shiftDay(today, 1);
  // Today also carries what should have left on a day before.
  const ofDay = orders
    .filter((order) =>
      which === "today"
        ? order.deliveryDate === day || (order.deliveryDate < day && !isMade(order))
        : order.deliveryDate === day,
    )
    .sort(byDeadline);
  const toMake = ofDay.filter((order) => !isMade(order));
  const [current, ...queue] = toMake;
  const made = ofDay.filter(isMade);
  const windows = [
    ...new Set([
      ...(delivery?.slots.map((slot) => slot.window) ?? []),
      ...ofDay.map((order) => order.deliveryWindow),
    ]),
  ];

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body-sm text-text-muted">
          O que montar, na ordem do prazo · {formatLongDate(day)}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {toMake.length > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                printSheet(toMake.map((order) => <ProductionSheet key={order.id} order={order} />))
              }
            >
              <Printer aria-hidden />
              Imprimir fichas
            </Button>
          ) : null}
          <DayToggle value={which} onChange={setWhich} />
        </div>
      </div>
      {ofDay.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="Nada para produzir neste dia"
          description="Quando houver entregas ou retiradas marcadas, os pedidos aparecem aqui na ordem do prazo."
        />
      ) : (
        <>
          {current ? (
            <Section title={`Fazer agora · ${made.length} de ${ofDay.length} prontos`}>
              <OnTheBench order={current} now={now} />
            </Section>
          ) : (
            <p className="flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-body-sm font-semibold text-success">
              <Check className="size-4" aria-hidden />
              Tudo pronto: {formatCount(made.length, "pedido feito", "pedidos feitos")}.
            </p>
          )}

          {toMake.length > 0 ? (
            <Section title={`Falta fazer · ${formatCount(toMake.length, "pedido", "pedidos")}`}>
              <div className="grid gap-3 sm:grid-cols-2">
                {windows.map((window) => {
                  const sums = tally(toMake.filter((order) => order.deliveryWindow === window));
                  if (sums.length === 0) return null;
                  return (
                    <div
                      key={window}
                      className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4"
                    >
                      <h3 className="text-body-sm font-semibold text-text-muted">{window}</h3>
                      <ul className="flex flex-col gap-2">
                        {sums.map(([name, quantity, productId]) => (
                          <li key={name} className="flex items-center gap-2">
                            <ItemPhoto image={photoOf(productId)} size="sm" />
                            <span className="w-8 shrink-0 font-semibold tabular-nums">
                              {quantity}×
                            </span>
                            {name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </Section>
          ) : null}

          {queue.length > 0 ? (
            <Section title="Em seguida">
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {queue.map((order) => (
                  <QueueRow key={order.id} order={order} now={now} />
                ))}
              </ul>
            </Section>
          ) : null}

          {made.length > 0 ? (
            <Section title={`Prontos · ${made.length}`}>
              <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
                {made.map((order) => (
                  <QueueRow key={order.id} order={order} now={now} />
                ))}
              </ul>
            </Section>
          ) : null}
        </>
      )}
    </div>
  );
}
