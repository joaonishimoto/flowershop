"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/cn";
import { formatPriceShort } from "@/lib/format";
import { formatTimeLeft, sameDayWindow } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";

import { useStorefront } from "./storefront-provider";

const score = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1 });

/** Thin band above the header: how long is left to order for today, and two facts that sell. */
export function TopStrip() {
  const { delivery, content } = useStorefront();
  const now = useNow();
  const window = now ? sameDayWindow(now, delivery) : null;
  const free = delivery.freeDelivery;

  return (
    <aside aria-label="Avisos da loja" className="bg-brand text-body-sm text-on-brand">
      <div className="mx-auto flex min-h-9 w-full max-w-content items-center justify-center gap-x-6 gap-y-1 px-4 sm:px-6 lg:justify-between lg:px-8">
        <p className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn(
              "size-2 shrink-0 rounded-full",
              window?.today === false
                ? "bg-on-brand/50"
                : "animate-live bg-live text-live motion-reduce:animate-none",
            )}
          />
          <span className="tabular-nums">
            {window === null ? (
              <>Peça até {delivery.sameDayCutoffHour}h e receba hoje</>
            ) : window.today ? (
              <>
                Entrega <strong className="font-semibold">hoje</strong> · faltam{" "}
                <strong className="font-semibold">{formatTimeLeft(window.minutesLeft)}</strong> para
                pedir
              </>
            ) : (
              <>
                Pedidos agora chegam <strong className="font-semibold">amanhã cedo</strong>
              </>
            )}
          </span>
        </p>
        <p className="hidden items-center gap-5 lg:flex">
          {free ? (
            <span>
              Frete grátis acima de{" "}
              <strong className="font-semibold">{formatPriceShort(free.minSubtotal)}</strong>{" "}
              {free.areaLabel}
            </span>
          ) : null}
          <span className="flex items-center gap-1.5">
            <Star className="size-3.5 fill-current" aria-hidden />
            <strong className="font-semibold">{score.format(content.reviewsSummary.score)}</strong>
            no Google
          </span>
        </p>
      </div>
    </aside>
  );
}
