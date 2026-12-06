"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { ArrowRight, GripVertical, MessageSquareText } from "lucide-react";
import { useState } from "react";

import {
  orderStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { cn } from "@/lib/cn";
import { formatCount, formatDayMonth, formatPrice } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { advanceLabel, nextStatus } from "./metrics";

const isStatus = (value: unknown): value is OrderStatus =>
  orderStatuses.some((status) => status === value);

/**
 * With the keyboard, each arrow press carries the card one whole column to the
 * side, measured from the columns on screen.
 */
const jumpColumn: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const direction = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0;
  const card = context.collisionRect;
  if (direction === 0 || !card) return undefined;

  const columns = [...context.droppableRects.values()].sort((a, b) => a.left - b.left);
  const center = card.left + card.width / 2;
  const from = columns.findIndex((column) => center >= column.left && center <= column.right);
  const to = columns[from + direction];
  if (from === -1 || !to) return undefined;

  event.preventDefault();
  return { x: currentCoordinates.x + to.left - columns[from].left, y: currentCoordinates.y };
};

type CardProps = { order: Order; today: string; onOpen: (order: Order) => void };

function CardBody({ order, today, onOpen }: CardProps) {
  const { setOrderStatus } = useDashboard();
  const next = nextStatus(order.status);
  const late = order.deliveryDate < today && order.status !== "delivered";
  const extra = order.items.length - 1;

  return (
    <>
      <button
        type="button"
        onClick={() => onOpen(order)}
        className="flex flex-col gap-0.5 rounded-sm text-left focus-ring"
      >
        <span className="font-semibold">
          {order.items[0].name}
          {extra > 0 ? <span className="font-normal text-text-muted"> +{extra}</span> : null}
        </span>
        <span className="text-text-muted">
          {order.recipientName} · {order.neighborhood}
        </span>
      </button>
      <div className="flex items-center gap-2 text-caption text-text-muted">
        <span className={cn("tabular-nums", late && "font-semibold text-danger")}>
          {order.deliveryDate === today ? "Hoje" : formatDayMonth(order.deliveryDate)} ·{" "}
          {order.deliveryWindow}
        </span>
        {order.cardMessage ? (
          <MessageSquareText className="size-3.5" aria-label="Com cartão" />
        ) : null}
        <span className="ml-auto text-text tabular-nums">{formatPrice(order.total)}</span>
      </div>
      {next ? (
        <button
          type="button"
          onClick={() => setOrderStatus(order.id, next)}
          className="flex items-center justify-center gap-1 rounded-sm border border-border py-1 text-caption font-semibold text-text-muted focus-ring transition-colors duration-fast hover:border-border-strong hover:text-text"
        >
          {advanceLabel[order.status]}
          <ArrowRight className="size-3" aria-hidden />
        </button>
      ) : null}
    </>
  );
}

const cardClassName =
  "flex flex-col gap-2 rounded-md border border-border bg-surface p-3 text-body-sm shadow-sm";

function DraggableCard(props: CardProps) {
  const { order } = props;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: order.id,
  });
  // The whole card drags with mouse or touch. Keyboard dragging stays on the
  // handle, so Space and Enter on the card's own buttons keep their meaning.
  const pointerListeners = Object.fromEntries(
    Object.entries(listeners ?? {}).filter(([name]) => name !== "onKeyDown"),
  );

  return (
    <li
      ref={setNodeRef}
      {...pointerListeners}
      className={cn(cardClassName, "relative cursor-grab", isDragging && "opacity-40")}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-caption text-text-muted">Nº {order.number}</span>
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          type="button"
          aria-label={`Mover o pedido ${order.number}`}
          className="-m-1 rounded-sm p-1 text-text-muted focus-ring hover:text-text"
        >
          <GripVertical className="size-3.5" aria-hidden />
        </button>
      </div>
      <CardBody {...props} />
    </li>
  );
}

type ColumnProps = {
  status: OrderStatus;
  orders: Order[];
  today: string;
  onOpen: CardProps["onOpen"];
};

function Column({ status, orders, today, onOpen }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      aria-label={`${orderStatusLabel[status]}, ${formatCount(orders.length, "pedido", "pedidos")}`}
      className="flex w-(--c-kanban-column-width) shrink-0 snap-start flex-col gap-2"
    >
      <h2 className="flex items-center gap-2 px-1 text-body-sm font-semibold">
        {orderStatusLabel[status]}
        <span className="font-normal text-text-muted tabular-nums">{orders.length}</span>
      </h2>
      <ul
        ref={setNodeRef}
        className={cn(
          "flex min-h-24 flex-1 flex-col gap-2 rounded-lg bg-surface-sunken p-2 transition-colors duration-fast",
          isOver && "bg-brand-subtle",
        )}
      >
        {orders.map((order) => (
          <DraggableCard key={order.id} order={order} today={today} onOpen={onOpen} />
        ))}
        {orders.length === 0 ? (
          <li className="px-2 py-4 text-center text-caption text-text-muted">Nenhum pedido</li>
        ) : null}
      </ul>
    </section>
  );
}

type BoardProps = { orders: Order[]; today: string; onOpen: CardProps["onOpen"] };

/**
 * Orders as columns, one per step. Cards move by dragging (mouse, touch or
 * keyboard on the handle) or with the button that sends them to the next step.
 */
export function OrdersBoard({ orders, today, onOpen }: BoardProps) {
  const { setOrderStatus } = useDashboard();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: jumpColumn }),
  );
  const dragging = orders.find((order) => order.id === draggingId) ?? null;

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggingId(null);
    const target = event.over?.id;
    const order = orders.find((item) => item.id === event.active.id);
    if (order && isStatus(target) && target !== order.status) setOrderStatus(order.id, target);
  };

  // What a screen reader hears while a card is dragged with the keyboard.
  const describe = (orderId: unknown, target: unknown) => {
    const number = orders.find((order) => order.id === orderId)?.number ?? "";
    return isStatus(target)
      ? `Pedido ${number} sobre a coluna ${orderStatusLabel[target]}.`
      : `Pedido ${number} fora das colunas.`;
  };

  return (
    <DndContext
      sensors={sensors}
      accessibility={{
        screenReaderInstructions: {
          draggable:
            "Para mover o pedido, aperte espaço, use as setas para escolher a coluna e aperte espaço de novo. Esc cancela.",
        },
        announcements: {
          onDragStart: ({ active }) =>
            describe(active.id, null).replace("fora das colunas", "em movimento"),
          onDragOver: ({ active, over }) => describe(active.id, over?.id),
          onDragEnd: ({ active, over }) =>
            isStatus(over?.id)
              ? `Pedido solto na coluna ${orderStatusLabel[over.id]}.`
              : describe(active.id, null),
          onDragCancel: () => "Movimento cancelado.",
        },
      }}
      onDragStart={(event) => setDraggingId(String(event.active.id))}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggingId(null)}
    >
      <div className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:-mx-8 lg:snap-none lg:scroll-px-8 lg:px-8">
        {orderStatuses.map((status) => (
          <Column
            key={status}
            status={status}
            orders={orders.filter((order) => order.status === status)}
            today={today}
            onOpen={onOpen}
          />
        ))}
      </div>
      <DragOverlay>
        {dragging ? (
          <div className={cn(cardClassName, "cursor-grabbing shadow-lg")}>
            <span className="font-mono text-caption text-text-muted">Nº {dragging.number}</span>
            <CardBody order={dragging} today={today} onOpen={onOpen} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
