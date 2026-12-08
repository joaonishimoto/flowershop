"use client";

import { Check, MapPin, Phone, Share2, Store, Truck } from "lucide-react";
import { useId, useState } from "react";

import type { Order } from "@/data/schemas/order";
import { Button, buttonVariants } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { Input } from "@/design-system/components/input";
import { cn } from "@/lib/cn";
import { formatCount, formatLongDate } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { DeliveriesMap, type MapStop } from "./deliveries-map";
import { DayToggle, type WhichDay } from "./day-toggle";
import { advanceLabelFor, shiftDay } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { useOrderWhatsApp } from "./order-card";
import { mapLink } from "./order-detail";
import { Screen, Section } from "./screen";
import { StatusBadge } from "./status-badge";

const isPickup = (order: Order) => order.fulfillment === "pickup";
const PICKUPS = "Retiradas na loja";
const areaOf = (order: Order) => (isPickup(order) ? PICKUPS : order.neighborhood);

/** The day's deliveries as plain text, for the driver's WhatsApp. */
export function driverList(orders: Order[], day: string, windows: string[]): string {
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

type RowProps = { order: Order; city: string; couriersId: string };

function DeliveryRow({ order, city, couriersId }: RowProps) {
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

/** What leaves the shop on a day, by delivery window and then by area. */
export function DeliveriesScreen() {
  const { orders, today, delivery, store } = useDashboard();
  const [which, setWhich] = useState<WhichDay>("today");
  const day = today ? (which === "today" ? today : shiftDay(today, 1)) : "";
  const ofDay = orders.filter((order) => order.deliveryDate === day);
  const windows = [
    ...new Set([
      ...(delivery?.slots.map((slot) => slot.window) ?? []),
      ...ofDay.map((order) => order.deliveryWindow),
    ]),
  ];
  const couriersId = useId();
  // Names already used, offered again so each driver is typed once.
  const couriers = [...new Set(orders.flatMap((order) => (order.courier ? [order.courier] : [])))];
  const toDrive = ofDay.filter((order) => !isPickup(order) && order.status !== "delivered");
  const stops: MapStop[] = ofDay
    .filter((order) => !isPickup(order))
    .map((order) => ({
      id: order.id,
      title: `${order.recipientName} · Nº ${order.number}`,
      detail: [order.address, order.neighborhood, order.deliveryWindow].filter(Boolean).join(" · "),
      street: order.address,
      district: order.neighborhood,
      done: order.status === "delivered",
    }));

  return (
    <Screen
      title="Entregas"
      description={day ? formatLongDate(day) : undefined}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {toDrive.length > 0 ? (
            <a
              href={`https://wa.me/?text=${encodeURIComponent(driverList(ofDay, day, windows))}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <Share2 aria-hidden />
              Enviar lista ao entregador
            </a>
          ) : null}
          <DayToggle value={which} onChange={setWhich} />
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
          description="As entregas e retiradas marcadas aparecem aqui, separadas por horário e por região."
        />
      ) : (
        <>
          {stops.length > 0 ? (
            <Section title={`Mapa · ${formatCount(stops.length, "entrega", "entregas")}`}>
              <DeliveriesMap store={store} stops={stops} />
            </Section>
          ) : null}
          {windows.map((window) => {
            const inWindow = ofDay.filter((order) => order.deliveryWindow === window);
            if (inWindow.length === 0) return null;
            const done = inWindow.filter((order) => order.status === "delivered").length;
            // Areas with something still to leave come first; pickups stay at the end.
            const areas = [...new Set(inWindow.map(areaOf))].sort(
              (a, b) => Number(a === PICKUPS) - Number(b === PICKUPS) || a.localeCompare(b),
            );
            return (
              <Section
                key={window}
                title={`${window} · ${formatCount(inWindow.length, "pedido", "pedidos")} · ${done} ${done === 1 ? "entregue" : "entregues"}`}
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
          })}
        </>
      )}
    </Screen>
  );
}
