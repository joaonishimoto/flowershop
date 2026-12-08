"use client";

import { ArrowRight, Ellipsis, Mail, Store, Truck } from "lucide-react";

import { orderStatusLabel, orderStatuses, type Order } from "@/data/schemas/order";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { ItemPhoto } from "@/design-system/components/item-photo";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { deadlineLabel, urgencyOf, type Urgency } from "@/lib/order-deadline";
import { whatsappLink, whatsappNumber } from "@/lib/whatsapp";

import { useDashboard } from "./dashboard-provider";
import { defaultOrderCardStyle, useDashboardStore, type OrderCardStyle } from "./dashboard-store";
import { momentFor, orderMessage } from "./messages";
import { advanceLabelFor, advanceShortLabelFor } from "./metrics";
import { useAdvanceOrder } from "./order-actions";
import { useItemPhoto } from "./use-item-photo";
import { useMessageTemplates } from "./use-messages";

/** Items of an order in one line: "2× Buquê Primavera +1". */
export function itemsSummary(order: Order): string {
  const [first, ...rest] = order.items;
  const head = first.quantity > 1 ? `${first.quantity}× ${first.name}` : first.name;
  return rest.length > 0 ? `${head} +${rest.length}` : head;
}

/** Link that opens WhatsApp with the message that fits the order's step. Null without a phone. */
export function useOrderWhatsApp(order: Order): string | null {
  const { store } = useDashboard();
  const templates = useMessageTemplates();
  if (!order.buyerPhone) return null;
  return whatsappLink(
    whatsappNumber(order.buyerPhone),
    orderMessage(momentFor(order.status), order, store.name, templates),
  );
}

type OrderMenuProps = { order: Order; onOpen: (order: Order) => void };

/** Everything that is not the next step: open, write to the customer, fix a step. */
export function OrderMenu({ order, onOpen }: OrderMenuProps) {
  const { setOrderStatus, markOrderPaid } = useDashboard();
  const whatsapp = useOrderWhatsApp(order);
  const previous = orderStatuses[orderStatuses.indexOf(order.status) - 1];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Mais ações do pedido ${order.number}`}
        className="-m-1 flex size-8 shrink-0 items-center justify-center rounded-md text-text-muted focus-ring transition-colors duration-fast hover:bg-surface-sunken hover:text-text"
      >
        <Ellipsis className="size-4" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={() => onOpen(order)}>Abrir o pedido</DropdownMenuItem>
        {whatsapp ? (
          <DropdownMenuItem asChild>
            <a href={whatsapp} target="_blank" rel="noreferrer">
              <WhatsAppIcon aria-hidden />
              Avisar o cliente
            </a>
          </DropdownMenuItem>
        ) : null}
        {order.paid === false ? (
          <DropdownMenuItem
            onSelect={() => {
              markOrderPaid(order.id);
              toast(`Pedido Nº ${order.number} marcado como pago`);
            }}
          >
            Marcar como pago
          </DropdownMenuItem>
        ) : null}
        {previous ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setOrderStatus(order.id, previous)}>
              Voltar para {orderStatusLabel[previous]}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

type OrderCardProps = OrderMenuProps & {
  now: Date;
  /** Shown at the top right, before the menu: the drag handle of the board. */
  handle?: React.ReactNode;
  className?: string;
};

/** What a card shows, already in words: the same for a real order and for the preview in settings. */
export type CardFace = {
  when: string;
  urgency: Urgency;
  title: string;
  /** Other items of the order, beyond the first. */
  extra: number;
  pickup: boolean;
  who: string;
  price: string;
  unpaid: boolean;
  hasCardMessage: boolean;
  /** Small photo of the first item, beside the title. */
  photo?: React.ReactNode;
  /** Top right: drag handle and menu. */
  tools?: React.ReactNode;
  /** The words of the next step; null when the order has none. */
  action: string | null;
  /** The same step in one word, shown beside the arrow. */
  actionShort: string | null;
  onOpen?: () => void;
  onAdvance?: () => void;
};

/** A button on a real card; plain text in the settings preview, which has nothing to press. */
function Press({
  onClick,
  children,
  ...rest
}: { onClick?: (() => void) | undefined; children: React.ReactNode } & Pick<
  React.ComponentProps<"button">,
  "className" | "aria-label" | "title"
>) {
  if (!onClick) return <span className={rest.className}>{children}</span>;
  return (
    <button type="button" onClick={onClick} {...rest}>
      {children}
    </button>
  );
}

/** Photo and title side by side; without a photo, the title alone. */
const Headline = ({ face, className }: { face: CardFace; className?: string }) =>
  face.photo ? (
    <span className={cn("flex items-center gap-2.5", className)}>
      {face.photo}
      <Title face={face} className="min-w-0" />
    </span>
  ) : (
    <Title face={face} className={className} />
  );

const Title = ({ face, className }: { face: CardFace; className?: string }) => (
  <Press
    onClick={face.onOpen}
    className={cn(
      "leading-tight rounded-sm text-left font-heading text-body font-semibold focus-ring",
      className,
    )}
  >
    {face.title}
    {face.extra > 0 ? <span className="font-normal text-text-muted"> +{face.extra}</span> : null}
  </Press>
);

/** The order has a card message to write. An envelope, so it does not read as a chat. */
const CardNote = () => (
  <span className="flex shrink-0" title="Tem mensagem de cartão">
    <Mail className="size-3.5" aria-label="Tem mensagem de cartão" />
  </span>
);

const Unpaid = ({ className }: { className?: string }) => (
  <span className={cn("font-semibold whitespace-nowrap text-warning", className)}>a pagar</span>
);

/**
 * The next step: one word and a green arrow in a circle. The full wording
 * ("Começar a produção") stays in the hint and for screen readers.
 */
function Advance({ face, className }: { face: CardFace; className?: string }) {
  if (!face.action) return null;
  return (
    <Press
      onClick={face.onAdvance}
      aria-label={face.action}
      title={face.action}
      className={cn(
        "group/advance flex shrink-0 items-center gap-2 rounded-full font-semibold text-brand-text focus-ring",
        className,
      )}
    >
      {face.actionShort}
      <span className="flex size-(--c-order-action-size) items-center justify-center rounded-full bg-brand text-on-brand transition-colors duration-fast group-hover/advance:bg-brand-hover">
        <ArrowRight className="size-4" aria-hidden />
      </span>
    </Press>
  );
}

/** Florist's tag: punched hole, dashed tear line, the next step on the stub. */
function TagFace({ face }: { face: CardFace }) {
  const Way = face.pickup ? Store : Truck;
  return (
    <>
      <div className="flex flex-col gap-2 p-(--c-order-card-padding)">
        <div className="flex min-h-6 items-center gap-2">
          <span
            className="size-(--c-order-tag-hole) shrink-0 rounded-full bg-surface-sunken ring-2 ring-border-strong ring-inset"
            aria-hidden
          />
          <span
            className={cn(
              "tracking-wide min-w-0 font-mono text-caption font-semibold uppercase",
              face.urgency === "late"
                ? "text-danger"
                : face.urgency === "soon"
                  ? "text-warning"
                  : "text-text-muted",
            )}
          >
            {face.when}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1">{face.tools}</span>
        </div>
        <Headline face={face} />
        <span className="flex items-center gap-1.5 text-text-muted">
          <Way className="size-3.5 shrink-0" aria-hidden />
          <span className="sr-only">{face.pickup ? "Retirada: " : "Entrega: "}</span>
          <span className="min-w-0 truncate">{face.who}</span>
          {face.hasCardMessage ? <CardNote /> : null}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-dashed border-border-strong px-(--c-order-card-padding) py-2.5">
        <span className="font-mono whitespace-nowrap tabular-nums">{face.price}</span>
        {face.unpaid ? <Unpaid className="font-mono text-caption uppercase" /> : null}
        <Advance face={face} className="ml-auto" />
      </div>
    </>
  );
}

/** Petal: a soft corner in the brand colours and one round button for the next step. */
function PetalFace({ face }: { face: CardFace }) {
  return (
    <>
      <span
        className={cn(
          "pointer-events-none absolute top-(--c-order-petal-offset) right-(--c-order-petal-offset) size-(--c-order-petal-size) rounded-full",
          face.urgency === "late" ? "bg-danger-subtle" : "bg-accent-subtle",
        )}
        aria-hidden
      />
      <div className="relative flex min-h-6 items-center gap-2">
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-caption font-semibold",
            face.urgency === "late"
              ? "bg-danger text-text-inverse"
              : face.urgency === "soon"
                ? "bg-warning-subtle text-warning"
                : face.urgency === "done"
                  ? "bg-surface-sunken text-text-muted"
                  : "bg-accent-subtle text-accent-text",
          )}
        >
          {face.when}
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-1">{face.tools}</span>
      </div>
      <Headline face={face} className="relative" />
      <div className="relative flex items-end gap-2">
        <span className="flex min-w-0 flex-1 flex-col text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="sr-only">{face.pickup ? "Retirada: " : "Entrega: "}</span>
            <span className="min-w-0 truncate">{face.who}</span>
            {face.hasCardMessage ? <CardNote /> : null}
          </span>
          <span>
            <span className="font-semibold text-text tabular-nums">{face.price}</span>
            {face.unpaid ? (
              <>
                {" · "}
                <Unpaid />
              </>
            ) : (
              " · pago"
            )}
          </span>
        </span>
        <Advance face={face} />
      </div>
    </>
  );
}

/** The card's face in the style the shop picked. */
export function OrderCardFace({ style, face }: { style: OrderCardStyle; face: CardFace }) {
  return style === "petal" ? <PetalFace face={face} /> : <TagFace face={face} />;
}

/** The shell that goes with each face, with a quiet lift on hover. */
export const orderCardClassName = (style: OrderCardStyle) =>
  style === "petal"
    ? "relative flex flex-col gap-2 overflow-hidden rounded-(--c-order-card-radius) bg-surface p-(--c-order-card-padding) text-body-sm shadow-sm transition-shadow duration-fast hover:shadow-md hover:ring-1 hover:ring-border-strong"
    : "flex flex-col rounded-(--c-order-card-radius) bg-surface text-body-sm shadow-sm transition-shadow duration-fast hover:shadow-md hover:ring-1 hover:ring-border-strong";

/** The style of the open shop. */
export function useOrderCardStyle(): OrderCardStyle {
  const { store } = useDashboard();
  return useDashboardStore((state) => state.orderCardStyles[store.id]) ?? defaultOrderCardStyle;
}

/** First name only: the card is read at a glance, the full name is in the order. */
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/**
 * One order with what decides its priority: deadline, items, where it goes and
 * what is owed. One button moves it to the next step.
 */
export function OrderCardBody({ order, now, onOpen, handle }: OrderCardProps) {
  const advance = useAdvanceOrder();
  const style = useOrderCardStyle();
  const photoOf = useItemPhoto();
  const pickup = order.fulfillment === "pickup";
  const [first, ...rest] = order.items;

  return (
    <OrderCardFace
      style={style}
      face={{
        when: deadlineLabel(order, now),
        urgency: urgencyOf(order, now),
        title: first.quantity > 1 ? `${first.quantity}× ${first.name}` : first.name,
        extra: rest.length,
        pickup,
        who: `${firstName(order.recipientName)} · ${pickup ? "retira na loja" : order.neighborhood}`,
        price: formatPrice(order.total),
        unpaid: order.paid === false,
        hasCardMessage: Boolean(order.cardMessage),
        photo: <ItemPhoto image={photoOf(first.productId)} size="sm" />,
        tools: (
          <>
            {handle}
            <OrderMenu order={order} onOpen={onOpen} />
          </>
        ),
        action: advanceLabelFor(order),
        actionShort: advanceShortLabelFor(order),
        onOpen: () => onOpen(order),
        onAdvance: () => advance(order),
      }}
    />
  );
}

export function OrderCard({ className, ...props }: OrderCardProps) {
  const style = useOrderCardStyle();
  return (
    <li className={cn(orderCardClassName(style), className)}>
      <OrderCardBody {...props} />
    </li>
  );
}
