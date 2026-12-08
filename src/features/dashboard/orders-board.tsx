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
import { GripVertical } from "lucide-react";
import { useState } from "react";

import {
  orderStatuses,
  orderStatusLabel,
  type Order,
  type OrderStatus,
} from "@/data/schemas/order";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

import { useDashboard } from "./dashboard-provider";
import { OrderCardBody, orderCardClassName, useOrderCardStyle } from "./order-card";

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

type CardProps = { order: Order; now: Date; onOpen: (order: Order) => void };

function DraggableCard(props: CardProps) {
  const { order } = props;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: order.id,
  });
  // The whole card drags with mouse or touch. Keyboard dragging stays on the
  // handle, so Space and Enter on the card's own buttons keep their meaning.
  const style = useOrderCardStyle();
  const pointerListeners = Object.fromEntries(
    Object.entries(listeners ?? {}).filter(([name]) => name !== "onKeyDown"),
  );

  return (
    <li
      ref={setNodeRef}
      {...pointerListeners}
      className={cn(orderCardClassName(style), "relative cursor-grab", isDragging && "opacity-40")}
    >
      <OrderCardBody
        {...props}
        handle={
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            type="button"
            aria-label={`Mover o pedido ${order.number}`}
            // No icon: the whole card drags. This stays for the keyboard and shows only when focused.
            className="sr-only items-center justify-center rounded-md text-text-muted focus-ring focus-visible:not-sr-only focus-visible:flex focus-visible:size-8"
          >
            <GripVertical className="size-3.5" aria-hidden />
          </button>
        }
      />
    </li>
  );
}

type ColumnProps = {
  status: OrderStatus;
  orders: Order[];
  now: Date;
  onOpen: CardProps["onOpen"];
};

function Column({ status, orders, now, onOpen }: ColumnProps) {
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
          <DraggableCard key={order.id} order={order} now={now} onOpen={onOpen} />
        ))}
        {orders.length === 0 ? (
          <li className="px-2 py-4 text-center text-caption text-text-muted">Nenhum pedido</li>
        ) : null}
      </ul>
    </section>
  );
}

type BoardProps = { orders: Order[]; now: Date; onOpen: CardProps["onOpen"] };

/**
 * Orders as columns, one per step, the most urgent at the top. Cards move by
 * dragging (mouse, touch or keyboard on the handle) or with the button that
 * sends them to the next step.
 */
export function OrdersBoard({ orders, now, onOpen }: BoardProps) {
  const { setOrderStatus } = useDashboard();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const cardStyle = useOrderCardStyle();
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
            now={now}
            onOpen={onOpen}
          />
        ))}
      </div>
      <DragOverlay>
        {dragging ? (
          <div className={cn(orderCardClassName(cardStyle), "cursor-grabbing shadow-lg")}>
            <OrderCardBody order={dragging} now={now} onOpen={onOpen} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
