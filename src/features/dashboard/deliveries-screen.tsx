"use client";

import {
  Check,
  Clock,
  Link2,
  List,
  Map as MapIcon,
  MapPin,
  Phone,
  Share2,
  Store,
  Truck,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Button, buttonVariants } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input } from "@/design-system/components/input";
import { Segmented } from "@/design-system/components/segmented";
import { copyCourierLink, courierLink } from "@/features/courier/courier-link";
import { cn } from "@/lib/cn";
import { formatCount, formatLongDate } from "@/lib/format";
import { mapLink } from "@/lib/map-link";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { DeliveriesMap, type MapStop } from "./deliveries-map";
import { DayToggle, type WhichDay } from "./day-toggle";
import { advanceLabelFor, shiftDay } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { useOrderWhatsApp } from "./order-card";
import { Screen, Section } from "./screen";
import { StatusBadge } from "./status-badge";

const isPickup = (order: Order) => order.fulfillment === "pickup";
const PICKUPS = "Retiradas na loja";
const areaOf = (order: Order) => (isPickup(order) ? PICKUPS : order.neighborhood);

/** The day's deliveries as plain text, for the driver's WhatsApp. */
export function driverList(
  orders: Order[],
  day: string,
  windows: string[],
  /** The courier's page of each stop, where they mark it as delivered. */
  linkFor?: (order: Order) => string,
): string {
  const stops = orders.filter((order) => !isPickup(order) && order.status !== "delivered");
  const blocks = windows.flatMap((window) => {
    const inWindow = stops.filter((order) => order.deliveryWindow === window);
    if (inWindow.length === 0) return [];
    const lines = [...inWindow]
      .sort((a, b) => a.neighborhood.localeCompare(b.neighborhood))
      .map((order, index) =>
        [
          `${index + 1}. ${order.recipientName} (Nº ${order.number})`,
          `   ${[order.address, order.neighborhood].filter(Boolean).join(", ")}`,
          order.recipientPhone ? `   Tel.: ${order.recipientPhone}` : null,
          order.courier ? `   Entregador: ${order.courier}` : null,
          linkFor ? `   Marcar entregue: ${linkFor(order)}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
      );
    return [`*${window}*\n${lines.join("\n")}`];
  });
  return [`Entregas de ${formatLongDate(day)}`, ...blocks].join("\n\n");
}

const iconLinkClassName = cn(
  buttonVariants({ variant: "secondary" }),
  "w-(--c-control-height-md) px-0",
);

type RowProps = { order: Order; city: string; slug: string; couriersId: string };

function DeliveryRow({ order, city, slug, couriersId }: RowProps) {
  const patchOrder = useDashboardStore((state) => state.patchOrder);
  const advance = useAdvanceOrder();
  const whatsapp = useOrderWhatsApp(order);
  const pickup = isPickup(order);
  const phone = order.recipientPhone ?? order.buyerPhone;

  return (
    <li className="flex flex-col gap-3 px-4 py-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 flex-col text-body-sm">
          <p className="font-semibold">
            {order.recipientName}
            <span className="font-mono text-caption font-normal text-text-muted">
              {" "}
              Nº {order.number}
            </span>
          </p>
          <p className="text-text-muted">
            {pickup ? `Quem comprou: ${order.buyerName}` : (order.address ?? "Endereço a combinar")}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {pickup ? null : (
            <a
              href={mapLink(order, city)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Abrir o endereço de ${order.recipientName} no mapa`}
              className={iconLinkClassName}
            >
              <MapPin aria-hidden />
            </a>
          )}
          {phone ? (
            <a
              href={`tel:${phone.replace(/\D/g, "")}`}
              aria-label={`Ligar para ${order.recipientName}`}
              className={iconLinkClassName}
            >
              <Phone aria-hidden />
            </a>
          ) : null}
          {pickup ? null : (
            <button
              type="button"
              onClick={() => void copyCourierLink(slug, order)}
              aria-label={`Copiar o link do entregador do pedido ${order.number}`}
              title="Copiar o link do entregador"
              className={iconLinkClassName}
            >
              <Link2 aria-hidden />
            </button>
          )}
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label={`Avisar ${order.buyerName} no WhatsApp`}
              className={iconLinkClassName}
            >
              <WhatsAppIcon aria-hidden />
            </a>
          ) : null}
          {order.status === "ready" || order.status === "out_for_delivery" ? (
            <Button className="flex-1 sm:flex-none" onClick={() => advance(order)}>
              {order.status === "ready" ? advanceLabelFor(order) : "Entregue"}
            </Button>
          ) : order.status === "delivered" ? (
            <span className="flex flex-1 items-center justify-end gap-1 text-body-sm font-semibold text-success sm:flex-none">
              <Check className="size-4" aria-hidden />
              Entregue
            </span>
          ) : (
            <span className="flex flex-1 justify-end sm:flex-none">
              <StatusBadge status={order.status} />
            </span>
          )}
        </div>
      </div>
      {pickup ? null : (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            key={`courier-${order.courier ?? ""}`}
            aria-label={`Entregador do pedido ${order.number}`}
            placeholder="Entregador"
            list={couriersId}
            defaultValue={order.courier ?? ""}
            autoComplete="off"
            className="h-(--c-control-height-sm) text-body-sm"
            onBlur={(event) => {
              const courier = event.target.value.trim();
              if (courier !== (order.courier ?? "")) patchOrder(order.id, { courier });
            }}
          />
          {order.status === "delivered" ? (
            <Input
              key={`received-${order.receivedBy ?? ""}`}
              aria-label={`Quem recebeu o pedido ${order.number}`}
              placeholder="Quem recebeu"
              defaultValue={order.receivedBy ?? ""}
              autoComplete="off"
              className="h-(--c-control-height-sm) text-body-sm"
              onBlur={(event) => {
                const receivedBy = event.target.value.trim();
                if (receivedBy !== (order.receivedBy ?? "")) patchOrder(order.id, { receivedBy });
              }}
            />
          ) : null}
        </div>
      )}
    </li>
  );
}

type View = "map" | "list";

const isDone = (order: Order) => order.status === "delivered";

/** A group of the map view's list: the delivery window stands out, the count stays quiet. */
function GroupHeading({
  icon: Icon,
  title,
  count,
}: {
  icon: typeof Clock;
  title: string;
  count: string;
}) {
  return (
    <h3 className="sticky top-0 z-sticky flex items-center gap-2 border-y border-border bg-surface-sunken px-3 py-2">
      <Icon className="size-4 shrink-0 text-brand-text" aria-hidden />
      <span className="text-body font-semibold text-text tabular-nums">{title}</span>
      <span className="ml-auto rounded-pill bg-surface px-2 py-0.5 text-caption font-medium text-text-muted">
        {count}
      </span>
    </h3>
  );
}

/** One line of the map view's list: number, who, where and the next step. */
function StopRow({
  order,
  number,
  selected,
  onSelect,
}: {
  order: Order;
  number?: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const advance = useAdvanceOrder();
  const pickup = isPickup(order);
  const done = isDone(order);
  const row = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (selected) row.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  return (
    <li
      ref={row}
      className={cn(
        "flex items-start gap-3 px-3 py-2.5 transition-colors duration-fast",
        selected ? "bg-brand-subtle" : "hover:bg-surface-sunken",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`Mostrar ${order.recipientName} no mapa`}
        className="flex min-w-0 flex-1 items-start gap-3 text-left focus-ring"
      >
        <span
          className={cn(
            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-pill text-caption font-bold",
            pickup
              ? "bg-brand-subtle text-brand-text"
              : done
                ? "bg-surface-sunken text-text-muted"
                : "bg-accent-solid text-on-accent-solid",
          )}
          aria-hidden
        >
          {pickup ? <Store className="size-3.5" /> : done ? <Check className="size-3.5" /> : number}
        </span>
        <span className="flex min-w-0 flex-1 flex-col text-body-sm">
          <span className="truncate font-semibold">
            {order.recipientName}
            <span className="font-mono text-caption font-normal text-text-muted">
              {" "}
              Nº {order.number}
            </span>
          </span>
          <span className="truncate text-text-muted">
            {pickup
              ? `Retira: ${order.buyerName}`
              : [order.address, order.neighborhood].filter(Boolean).join(" · ")}
          </span>
        </span>
      </button>
      <span className="flex shrink-0 items-center gap-2">
        {order.status === "ready" || order.status === "out_for_delivery" ? (
          <Button
            size="sm"
            variant={selected ? "primary" : "secondary"}
            onClick={() => advance(order)}
          >
            {order.status === "ready" ? advanceLabelFor(order) : "Entregue"}
          </Button>
        ) : (
          <StatusBadge status={order.status} />
        )}
      </span>
    </li>
  );
}

/** What leaves the shop on a day: on a map beside the list of stops, or as a list by area. */
export function DeliveriesScreen() {
  const { orders, today, delivery, store } = useDashboard();
  const [chosenDay, setWhich] = useState<WhichDay | null>(null);
  const [view, setView] = useState<View>("map");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Only what still has to leave the shop: a delivered order is done and drops off the screen.
  const pendingOn = (date: string) =>
    orders.filter((order) => order.deliveryDate === date && !isDone(order));
  // Opens on today while something is left, otherwise on tomorrow when it has work.
  const which: WhichDay =
    chosenDay ??
    (today && pendingOn(today).length === 0 && pendingOn(shiftDay(today, 1)).length > 0
      ? "tomorrow"
      : "today");
  const day = today ? (which === "today" ? today : shiftDay(today, 1)) : "";
  const ofDay = orders.filter((order) => order.deliveryDate === day);
  const pending = ofDay.filter((order) => !isDone(order));
  const windows = [
    ...new Set([
      ...(delivery?.slots.map((slot) => slot.window) ?? []),
      ...ofDay.map((order) => order.deliveryWindow),
    ]),
  ];
  const couriersId = useId();
  // Names already used, offered again so each driver is typed once.
  const couriers = [...new Set(orders.flatMap((order) => (order.courier ? [order.courier] : [])))];
  const deliveries = pending.filter((order) => !isPickup(order));
  const pickups = pending.filter(isPickup);
  const toDrive = deliveries;
  const onTheWay = deliveries.filter((order) => order.status === "out_for_delivery");

  // Route order: by window, then by area, so the numbers follow the driver's list.
  const route = [...deliveries].sort(
    (a, b) =>
      windows.indexOf(a.deliveryWindow) - windows.indexOf(b.deliveryWindow) ||
      a.neighborhood.localeCompare(b.neighborhood) ||
      a.number - b.number,
  );
  const numberOf = new Map(route.map((order, index) => [order.id, index + 1]));
  const stops: MapStop[] = route.map((order) => ({
    id: order.id,
    title: `${numberOf.get(order.id)}. ${order.recipientName} · Nº ${order.number}`,
    detail: [order.address, order.neighborhood, order.deliveryWindow].filter(Boolean).join(" · "),
    street: order.address,
    district: order.neighborhood,
    done: isDone(order),
    number: numberOf.get(order.id),
  }));

  const stats = [
    ["Para entregar", toDrive.length],
    ["Em rota", onTheWay.length],
    ["Retiradas", pickups.length],
  ] as const;

  return (
    <Screen
      title="Entregas"
      description={day ? formatLongDate(day) : undefined}
      wide={view === "map"}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {toDrive.length > 0 ? (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(driverList(ofDay, day, windows, (order) => courierLink(store.slug, order.id)))}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <Share2 aria-hidden />
              Enviar lista ao entregador
            </a>
          ) : null}
          <DayToggle value={which} onChange={setWhich} />
          <Segmented
            label="Visualização"
            value={view}
            onChange={setView}
            options={[
              {
                value: "map",
                label: (
                  <>
                    <MapIcon aria-hidden />
                    Mapa
                  </>
                ),
              },
              {
                value: "list",
                label: (
                  <>
                    <List aria-hidden />
                    Lista
                  </>
                ),
              },
            ]}
          />
        </div>
      }
    >
      <datalist id={couriersId}>
        {couriers.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {ofDay.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="Nenhuma entrega neste dia"
          description="As entregas e retiradas marcadas aparecem aqui, no mapa e na lista."
        />
      ) : pending.length === 0 ? (
        <EmptyState
          icon={Check}
          title="Tudo entregue"
          description="Não falta nada para sair neste dia. Veja o próximo dia em Amanhã."
        />
      ) : (
        <>
          <dl className="grid grid-cols-2 divide-border overflow-hidden rounded-lg border border-border bg-surface sm:grid-cols-3 sm:divide-x">
            {stats.map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5 px-4 py-3">
                <dt className="text-caption text-text-muted">{label}</dt>
                <dd className="text-heading font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          {view === "map" ? (
            <div className="grid gap-4 lg:grid-cols-[var(--c-deliveries-list-width)_minmax(0,1fr)]">
              <div className="flex min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface lg:order-first lg:h-(--c-deliveries-map-height)">
                <div className="flex-1 overflow-y-auto">
                  {windows.map((window) => {
                    const inWindow = route.filter((order) => order.deliveryWindow === window);
                    if (inWindow.length === 0) return null;
                    return (
                      <section key={window}>
                        <GroupHeading
                          icon={Clock}
                          title={window}
                          count={formatCount(inWindow.length, "entrega", "entregas")}
                        />
                        <ul className="divide-y divide-border">
                          {inWindow.map((order) => (
                            <StopRow
                              key={order.id}
                              order={order}
                              number={numberOf.get(order.id)}
                              selected={selectedId === order.id}
                              onSelect={() => setSelectedId(order.id)}
                            />
                          ))}
                        </ul>
                      </section>
                    );
                  })}
                  {pickups.length > 0 ? (
                    <section>
                      <GroupHeading
                        icon={Store}
                        title={PICKUPS}
                        count={formatCount(pickups.length, "retirada", "retiradas")}
                      />
                      <ul className="divide-y divide-border">
                        {pickups.map((order) => (
                          <StopRow
                            key={order.id}
                            order={order}
                            selected={false}
                            onSelect={() => setSelectedId(null)}
                          />
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              </div>
              <div className="order-first lg:order-none">
                <DeliveriesMap
                  store={store}
                  stops={stops}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  className="h-(--c-map-height) lg:h-(--c-deliveries-map-height)"
                />
              </div>
            </div>
          ) : (
            windows.map((window) => {
              const inWindow = pending.filter((order) => order.deliveryWindow === window);
              if (inWindow.length === 0) return null;
              // Areas with something still to leave come first; pickups stay at the end.
              const areas = [...new Set(inWindow.map(areaOf))].sort(
                (a, b) => Number(a === PICKUPS) - Number(b === PICKUPS) || a.localeCompare(b),
              );
              return (
                <Section
                  key={window}
                  title={`${window} · ${formatCount(inWindow.length, "pedido", "pedidos")}`}
                >
                  <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface">
                    {areas.map((area) => {
                      const Icon = area === PICKUPS ? Store : Truck;
                      return (
                        <div key={area} className="flex flex-col">
                          <h3 className="flex items-center gap-2 bg-surface-sunken px-4 py-1.5 text-caption font-semibold text-text-muted first:rounded-t-lg">
                            <Icon className="size-3.5" aria-hidden />
                            {area}
                          </h3>
                          <ul className="divide-y divide-border">
                            {inWindow
                              .filter((order) => areaOf(order) === area)
                              .sort((a, b) => a.number - b.number)
                              .map((order) => (
                                <DeliveryRow
                                  key={order.id}
                                  order={order}
                                  city={store.city}
                                  slug={store.slug}
                                  couriersId={couriersId}
                                />
                              ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </Section>
              );
            })
          )}
        </>
      )}
    </Screen>
  );
}
