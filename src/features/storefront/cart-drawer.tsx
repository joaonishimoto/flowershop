"use client";

import { MapPin, Plus, ShieldCheck, Trash2, Truck } from "lucide-react";
import Image from "next/image";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/design-system/components/button";
import { Dialog, SheetContent } from "@/design-system/components/dialog";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { dismissToasts } from "@/design-system/components/toast";
import { Skeleton } from "@/design-system/components/skeleton";
import { LinkButton } from "@/features/shell/link-button";
import { bundleContents, bundleSummary } from "@/lib/bundles";
import { cn } from "@/lib/cn";
import { formatCount, formatPriceShort } from "@/lib/format";
import type { PricedLine } from "@/lib/pricing";
import { routes } from "@/lib/routes";

import { useCartStore } from "./cart-store";
import { FlowerArt } from "./flower-art";
import { OrderDraftForm } from "./order-draft-form";
import { useStorefront } from "./storefront-provider";
import { CATALOG_ID, returnFocus, useStorefrontUi } from "./storefront-ui-store";
import { usePricedCart } from "./use-priced-cart";

type Cart = ReturnType<typeof usePricedCart>;

function Notice({ icon, won, children }: { icon: ReactNode; won?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border px-4 py-3 text-body-sm [&>svg]:size-5 [&>svg]:shrink-0",
        won
          ? "border-whatsapp/40 bg-whatsapp-subtle text-whatsapp-text"
          : "border-border bg-surface text-text",
      )}
    >
      {icon}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** How close the cart is to free delivery, or why it does not apply. */
function FreeDelivery({ cart }: { cart: Cart }) {
  const { delivery } = useStorefront();
  const offer = delivery.freeDelivery;
  if (!offer) return null;

  if (cart.neighborhood?.pickup) {
    return <Notice icon={<MapPin aria-hidden />}>Retirada grátis na loja.</Notice>;
  }
  if (cart.neighborhood && !offer.neighborhoodIds.includes(cart.neighborhood.id)) {
    return (
      <Notice icon={<Truck aria-hidden />}>
        O frete grátis acima de {formatPriceShort(offer.minSubtotal)} vale {offer.areaLabel}.
      </Notice>
    );
  }

  const { subtotal } = cart.totals;
  const missing = Math.max(0, offer.minSubtotal - subtotal);
  const percent = Math.min(100, Math.round((subtotal / offer.minSubtotal) * 100));
  return (
    <Notice icon={<Truck aria-hidden />} won={missing === 0}>
      <p aria-live="polite">
        {missing === 0 ? (
          <>
            <strong className="font-semibold">Frete grátis</strong> {offer.areaLabel} liberado
          </>
        ) : (
          <>
            Faltam <strong className="font-semibold">{formatPriceShort(missing)}</strong> para o
            frete grátis {offer.areaLabel}
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progresso para o frete grátis"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-sunken"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-slow ease-soft",
            missing === 0 ? "bg-whatsapp" : "bg-brand",
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </Notice>
  );
}

function Line({ line }: { line: PricedLine }) {
  const { storeId, addOns, products } = useStorefront();
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const size = line.product.sizes.find((item) => item.id === line.sizeId);
  const extras = addOns.filter((addOn) => line.addOnIds.includes(addOn.id));
  const contents = bundleContents(line.product, products, addOns);
  const sizeText = contents
    ? bundleSummary(contents)
    : size && line.product.sizes.length > 1
      ? [`Tamanho ${size.label}`, size.detail].filter(Boolean).join(" · ")
      : (size?.detail ?? line.product.kind);

  return (
    <li className="flex gap-4 border-b border-border py-4">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-md bg-surface-sunken">
        {line.product.image ? (
          <Image src={line.product.image.src} alt="" fill sizes="80px" className="object-cover" />
        ) : (
          <FlowerArt seed={line.product.id} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <div className="flex w-full items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold">{line.product.name}</p>
            {sizeText ? <p className="text-body-sm text-text-muted">{sizeText}</p> : null}
          </div>
          <span className="font-bold whitespace-nowrap tabular-nums">
            {formatPriceShort(line.total)}
          </span>
        </div>
        {extras.map((addOn) => (
          <span
            key={addOn.id}
            className="rounded-full bg-accent-subtle px-2.5 py-0.5 text-caption font-medium text-accent-text"
          >
            + {addOn.name}
          </span>
        ))}
        <div className="mt-1 flex items-center gap-2">
          <QuantityStepper
            value={line.quantity}
            onChange={(quantity) => setQuantity(storeId, line.key, quantity)}
            label={line.product.name}
          />
          <button
            type="button"
            onClick={() => remove(storeId, line.key)}
            aria-label={`Remover ${line.product.name}`}
            className="flex size-10 items-center justify-center rounded-full text-text-muted focus-ring transition-colors duration-base hover:bg-surface-sunken hover:text-danger"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </li>
  );
}

/** Extras the last product in the cart does not have yet, one tap away. */
function Suggestions({ line }: { line: PricedLine }) {
  const { storeId, addOns } = useStorefront();
  const addAddOn = useCartStore((state) => state.addAddOn);
  const offered =
    line.product.takesAddOns === false
      ? []
      : addOns.filter((addOn) => !line.addOnIds.includes(addOn.id));
  if (offered.length === 0) return null;

  return (
    <section aria-labelledby="sugestoes" className="flex flex-col gap-3 pt-5">
      <h3 id="sugestoes" className="text-body-sm font-semibold">
        Junte ao {line.product.name}
      </h3>
      <ul className="-mx-6 scrollbar-none flex gap-2.5 overflow-x-auto px-6 pb-1">
        {offered.map((addOn) => (
          <li key={addOn.id} className="w-(--c-upsell-width) shrink-0">
            <button
              type="button"
              onClick={() => addAddOn(storeId, line.key, addOn.id)}
              className="group flex w-full items-center gap-3 rounded-md border border-border bg-surface p-2 text-left focus-ring transition-colors duration-base hover:border-border-strong"
            >
              <span className="relative size-11 shrink-0 overflow-hidden rounded-sm bg-surface-sunken">
                {addOn.image ? (
                  <Image src={addOn.image.src} alt="" fill sizes="44px" className="object-cover" />
                ) : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col text-body-sm">
                <span className="truncate font-semibold">{addOn.shortName ?? addOn.name}</span>
                <span className="text-text-muted tabular-nums">
                  + {formatPriceShort(addOn.price)}
                </span>
              </span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-transform duration-base group-hover:scale-110">
                <Plus className="size-4" aria-hidden />
              </span>
              <span className="sr-only">Juntar ao pedido</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Totals({ cart }: { cart: Cart }) {
  const { totals, neighborhood, coupon } = cart;
  const row = "flex justify-between gap-4";
  return (
    <dl className="flex flex-col gap-1.5 text-body-sm text-text-muted">
      <div className={row}>
        <dt>Produtos</dt>
        <dd className="tabular-nums">{formatPriceShort(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 ? (
        <div className={row}>
          <dt>Cupom {coupon?.code}</dt>
          <dd className="tabular-nums">− {formatPriceShort(totals.discount)}</dd>
        </div>
      ) : null}
      <div className={row}>
        <dt>Entrega</dt>
        <dd className="tabular-nums">
          {neighborhood === null
            ? "Escolha a região"
            : totals.deliveryFee === 0
              ? "Grátis"
              : formatPriceShort(totals.deliveryFee)}
        </dd>
      </div>
      <div
        className={cn(
          row,
          "mt-1.5 items-baseline border-t border-dashed border-border-strong pt-3 text-text",
        )}
      >
        <dt className="text-subheading font-bold">Total</dt>
        <dd className="text-heading font-bold tabular-nums">{formatPriceShort(totals.total)}</dd>
      </div>
    </dl>
  );
}

/** The cart as a side drawer: what was chosen, what goes well with it and the order details. */
export function CartDrawer() {
  const data = useStorefront();
  const cart = usePricedCart(data);
  const open = useStorefrontUi((state) => state.cartOpen);
  const setOpen = useStorefrontUi((state) => state.setCartOpen);
  const setQuizOpen = useStorefrontUi((state) => state.setQuizOpen);
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const last = cart.lines.at(-1);
  const empty = cart.hydrated && cart.lines.length === 0;

  // The confirmation that offered the cart would cover its total.
  useEffect(() => {
    if (open) dismissToasts();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <SheetContent
        title="Sua cesta"
        onCloseAutoFocus={returnFocus}
        description={
          count > 0
            ? `${formatCount(count, "item", "itens")} · ${formatPriceShort(cart.totals.subtotal)}`
            : undefined
        }
        aria-describedby={count > 0 ? undefined : ""}
        className="max-w-(--c-drawer-width) bg-bg"
        footer={
          empty || !cart.hydrated ? null : (
            <div className="flex w-full flex-col gap-3 border-t border-border pt-4">
              <Totals cart={cart} />
              <LinkButton
                href={routes.checkout(data.slug)}
                size="lg"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                Continuar para o pagamento
              </LinkButton>
              <p className="flex items-start gap-2 text-body-sm text-text-muted">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent-text" aria-hidden />
                Você confere tudo e escolhe Pix ou cartão na próxima tela.
              </p>
            </div>
          )
        }
      >
        {!cart.hydrated ? (
          <div className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando a cesta">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <h3 className="font-heading text-heading">A cesta está vazia</h3>
            <p className="text-text-muted">Escolha um buquê no catálogo ou peça uma sugestão.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <LinkButton
                href={`${routes.storefront(data.slug)}#${CATALOG_ID}`}
                onClick={() => setOpen(false)}
              >
                Ver catálogo
              </LinkButton>
              <Button variant="outline" onClick={() => setQuizOpen(true)}>
                Quero sugestão
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col pb-6">
            <FreeDelivery cart={cart} />
            <ul aria-label="Itens da cesta" className="flex flex-col">
              {cart.lines.map((line) => (
                <Line key={line.key} line={line} />
              ))}
            </ul>
            {last ? <Suggestions line={last} /> : null}
            <div className="pt-8">
              <OrderDraftForm />
            </div>
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
