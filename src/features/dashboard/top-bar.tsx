"use client";

import { Bell, Settings } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/design-system/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { Switch } from "@/design-system/components/switch";
import { toast } from "@/design-system/components/toast";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { routes } from "@/lib/routes";
import { useNow } from "@/lib/use-now";

import { SearchButton } from "./command-search";
import { useDashboard } from "./dashboard-provider";
import { useDashboardStore } from "./dashboard-store";
import { chime } from "./new-order-alert";
import { countQueues } from "./order-queue";

const iconButton = cn(
  buttonVariants({ variant: "ghost" }),
  "relative w-(--c-control-height-md) px-0",
);

/** What needs the shop now: new orders to confirm and late ones, each a way into the list. */
function Notifications() {
  const { orders, today } = useDashboard();
  const now = useNow();
  const soundOn = useDashboardStore((state) => state.newOrderSound);
  const setSound = useDashboardStore((state) => state.setNewOrderSound);
  const counts = now && today ? countQueues(orders, now, today) : null;
  const waiting = (counts?.novos ?? 0) + (counts?.atrasados ?? 0);
  const fresh = orders
    .filter((order) => order.status === "new" && !order.cancelled)
    .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
    .slice(0, 5);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={iconButton}
        aria-label={waiting > 0 ? `Notificações: ${waiting} pedem atenção` : "Notificações"}
        title="Notificações"
      >
        <Bell aria-hidden />
        {waiting > 0 ? (
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 size-(--c-notify-dot-size) rounded-full bg-accent-solid ring-2 ring-surface"
          />
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-(--c-notify-width)">
        <p className="px-2.5 pt-1.5 pb-1 text-caption font-medium text-text-muted">Notificações</p>
        {counts && counts.atrasados > 0 ? (
          <DropdownMenuItem asChild>
            <Link href={`${routes.dashboardOrders}?fila=atrasados`}>
              <span
                className="size-(--c-notify-dot-size) shrink-0 rounded-full bg-danger-solid"
                aria-hidden
              />
              <span className="flex-1">
                {counts.atrasados === 1
                  ? "1 pedido atrasado"
                  : `${counts.atrasados} pedidos atrasados`}
              </span>
            </Link>
          </DropdownMenuItem>
        ) : null}
        {fresh.map((order) => (
          <DropdownMenuItem key={order.id} asChild>
            <Link href={`${routes.dashboardOrders}?pedido=${order.id}`}>
              <span
                className="size-(--c-notify-dot-size) shrink-0 rounded-full bg-accent-solid"
                aria-hidden
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">
                  Pedido novo · Nº {order.number}, {order.buyerName}
                </span>
                {order.createdAt ? (
                  <span className="text-caption text-text-muted">
                    às {formatTime(order.createdAt)}
                  </span>
                ) : null}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        {waiting === 0 ? (
          <p className="px-2.5 py-3 text-body-sm text-text-muted">
            Tudo em dia. Nada pedindo atenção.
          </p>
        ) : null}
        <DropdownMenuSeparator />
        <label className="flex cursor-pointer items-center gap-2 rounded-sm px-2.5 py-2 text-body-sm">
          <span className="flex-1">Som quando chega pedido</span>
          <Switch
            label="Som quando chega pedido"
            checked={soundOn}
            onCheckedChange={(on) => {
              setSound(on);
              // Playing it once shows how it sounds and lets the browser play it later.
              if (on) chime();
              toast(on ? "Som de pedido novo ligado" : "Som de pedido novo desligado");
            }}
          />
        </label>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * The bar fixed at the top of the panel: search on the left, notifications,
 * theme and settings on the right. On the phone only the icons stay.
 */
export function TopBar({ compact }: { compact: boolean }) {
  return (
    <>
      {compact ? null : <SearchButton />}
      <div className={cn("flex items-center gap-0.5", !compact && "ml-auto")}>
        {compact ? <SearchButton compact /> : null}
        <Notifications />
        <ModeToggle compact />
        {compact ? null : (
          <Link
            href={routes.dashboardSettings}
            className={iconButton}
            aria-label="Configurações"
            title="Configurações"
          >
            <Settings aria-hidden />
          </Link>
        )}
      </div>
    </>
  );
}
