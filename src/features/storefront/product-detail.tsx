"use client";

import { Check, Package, ShoppingBag, Truck } from "lucide-react";
import Image from "next/image";
import { Checkbox, RadioGroup } from "radix-ui";
import { useState, type MouseEvent } from "react";

import type { Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";
import { Button } from "@/design-system/components/button";
import { WhatsAppIcon } from "@/design-system/components/icons";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { formatScore, Stars } from "@/design-system/components/rating";
import { toast } from "@/design-system/components/toast";
import { bundleContents, type BundleContents } from "@/lib/bundles";
import { cn } from "@/lib/cn";
import { formatCount, formatPriceShort } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { sameDayWindow } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";
import { whatsappLink } from "@/lib/whatsapp";

import { useCartStore } from "./cart-store";
import { FlowerArt } from "./flower-art";
import { FLIGHT_PHOTO, flyToCart } from "./fly-to-cart";
import { useStorefront } from "./storefront-provider";
import { useStorefrontUi } from "./storefront-ui-store";

const optionCard =
  "relative rounded-md border border-border bg-surface text-left focus-ring transition-colors duration-base hover:border-border-strong data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle data-[state=checked]:ring-1 data-[state=checked]:ring-brand";

function CheckMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-5 items-center justify-center rounded-pill bg-brand text-on-brand",
        className,
      )}
    >
      <Check className="size-3" strokeWidth={3} aria-hidden />
    </span>
  );
}

function AddOnOption({
  addOn,
  checked,
  onChange,
}: {
  addOn: AddOn;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Checkbox.Root
      checked={checked}
      onCheckedChange={(value) => onChange(value === true)}
      className={cn(optionCard, "flex items-center gap-2.5 p-2")}
    >
      <span className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-surface-sunken">
        {addOn.image ? (
          <Image src={addOn.image.src} alt="" fill sizes="48px" className="object-cover" />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-body-sm">
        <span className="font-semibold">{addOn.shortName ?? addOn.name}</span>
        {addOn.detail ? <span className="text-text-muted">{addOn.detail}</span> : null}
        <span className="font-semibold tabular-nums">+ {formatPriceShort(addOn.price)}</span>
      </span>
      <Checkbox.Indicator className="absolute -top-1.5 -left-1.5">
        <CheckMark />
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}

/** What comes in a package, item by item, and how much cheaper it is than buying each one. */
function BundleContentsList({ bundle, price }: { bundle: BundleContents; price: number }) {
  return (
    <section aria-labelledby="pacote" className="mt-6">
      <p id="pacote" className="mb-2.5 flex items-center gap-2 text-body-sm font-semibold">
        <Package className="size-4 text-accent-text" aria-hidden />O que vem neste pacote
      </p>
      <ul className="divide-y divide-border rounded-md border border-border bg-surface">
        {bundle.lines.map((line) => (
          <li key={line.key} className="flex items-center gap-3 p-2.5 text-body-sm">
            <span className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-surface-sunken">
              {line.image ? (
                <Image src={line.image.src} alt="" fill sizes="48px" className="object-cover" />
              ) : null}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">
                {line.quantity > 1 ? `${line.quantity}× ` : null}
                {line.name}
              </span>
              {line.detail ? <span className="text-text-muted">{line.detail}</span> : null}
            </span>
            <span className="text-text-muted tabular-nums">{formatPriceShort(line.total)}</span>
          </li>
        ))}
      </ul>
      {bundle.saving > 0 ? (
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm">
          <span className="text-text-muted">
            Separados sairiam por <s className="tabular-nums">{formatPriceShort(bundle.sum)}</s>
          </span>
          <strong className="rounded-pill bg-accent-subtle px-2.5 py-0.5 font-semibold text-accent-text">
            No pacote sai por {formatPriceShort(price)}: você economiza{" "}
            {formatPriceShort(bundle.saving)}
          </strong>
        </p>
      ) : null}
    </section>
  );
}

type ProductDetailProps = {
  product: Product;
  /** The page shows the name as its main heading; the panel already has a title. */
  heading?: "h1" | "h2";
  /** Called after the product goes into the cart. */
  onAdded?: () => void;
  className?: string;
};

/**
 * A product with everything the customer chooses: size, extras and quantity,
 * with the price following each choice. Used by the panel over the catalogue
 * and by the product page.
 */
export function ProductDetail({
  product: loaded,
  heading: Heading = "h2",
  onAdded,
  className,
}: ProductDetailProps) {
  const { storeId, products, addOns, delivery, content } = useStorefront();
  // The catalogue in the page knows what the shop changed, such as a product that ran out.
  const product = products.find((item) => item.id === loaded.id) ?? loaded;
  const add = useCartStore((state) => state.add);
  const setCartOpen = useStorefrontUi((state) => state.setCartOpen);
  const now = useNow();
  const [sizeId, setSizeId] = useState<string | null>(product.sizes[0]?.id ?? null);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const bundle = bundleContents(product, products, addOns);
  const offered = product.takesAddOns === false ? [] : addOns;
  const size = product.sizes.find((item) => item.id === sizeId);
  const chosen = offered.filter((addOn) => addOnIds.includes(addOn.id));
  const total = unitPrice(product, sizeId, chosen) * quantity;
  const today = product.sameDayDelivery && (now ? sameDayWindow(now, delivery).today : true);

  const summary = [
    size?.detail,
    ...chosen.map((addOn) => (addOn.shortName ?? addOn.name).toLowerCase()),
  ].filter(Boolean);

  const toggleAddOn = (id: string, checked: boolean) =>
    setAddOnIds((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));

  const addToCart = (event: MouseEvent<HTMLButtonElement>) => {
    flyToCart(event.currentTarget);
    add(storeId, { productId: product.id, sizeId, addOnIds, quantity });
    toast(
      `${product.name} está na cesta`,
      <Button size="sm" onClick={() => setCartOpen(true)}>
        Ver cesta
      </Button>,
    );
    onAdded?.();
  };

  return (
    <div className={cn("md:grid md:grid-cols-2", className)}>
      <div
        {...{ [FLIGHT_PHOTO]: "" }}
        className="relative aspect-4/3 bg-surface-sunken md:aspect-auto md:min-h-(--c-panel-photo-height)"
      >
        {product.image ? (
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover"
          />
        ) : (
          <FlowerArt seed={product.id} />
        )}
        <p className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-md bg-surface/90 px-3 py-2.5 text-body-sm backdrop-blur-md">
          <span className="relative size-9 shrink-0 overflow-hidden rounded-full">
            <Image
              src={content.florist.avatar.src}
              alt=""
              fill
              sizes="36px"
              className="object-cover"
            />
          </span>
          Foto do ateliê. O seu é montado na hora, com as flores do dia.
        </p>
      </div>

      <div className="flex min-w-0 flex-col px-5 pt-6 md:px-8 md:pt-8">
        <p className="flex flex-wrap items-center gap-2 text-body-sm">
          {product.kind ? (
            <span className="font-semibold text-accent-text">{product.kind}</span>
          ) : null}
          {product.tag ? (
            <span className="rounded-pill bg-brand-subtle px-2.5 py-0.5 font-medium text-brand-text">
              {product.tag}
            </span>
          ) : null}
        </p>
        <Heading className="mt-2 font-heading text-title text-balance">{product.name}</Heading>
        {product.rating !== undefined ? (
          <p className="mt-2 flex items-center gap-2 text-body-sm text-text-muted">
            <Stars value={product.rating} />
            <span>
              {formatScore(product.rating)} de 5
              {product.reviewCount === undefined
                ? null
                : ` · ${formatCount(product.reviewCount, "avaliação", "avaliações")}`}
            </span>
          </p>
        ) : null}
        <p className="mt-4 text-text-muted">{product.description}</p>

        {bundle ? <BundleContentsList bundle={bundle} price={product.price} /> : null}

        {product.sizes.length > 1 ? (
          <fieldset className="mt-6 min-w-0">
            <legend className="mb-2.5 text-body-sm font-semibold">Tamanho</legend>
            <RadioGroup.Root
              aria-label="Tamanho"
              value={sizeId ?? ""}
              onValueChange={setSizeId}
              className="grid grid-cols-3 gap-2"
            >
              {product.sizes.map((item) => (
                <RadioGroup.Item
                  key={item.id}
                  value={item.id}
                  className={cn(optionCard, "flex flex-col gap-1 px-3 py-3")}
                >
                  <span className="font-semibold tabular-nums">
                    {item.label} · {formatPriceShort(product.price + item.priceDelta)}
                  </span>
                  {item.detail ? (
                    <span className="text-body-sm text-text-muted">{item.detail}</span>
                  ) : null}
                  <RadioGroup.Indicator className="absolute -top-1.5 -right-1.5">
                    <CheckMark />
                  </RadioGroup.Indicator>
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </fieldset>
        ) : null}

        {offered.length > 0 ? (
          <fieldset className="mt-6 min-w-0">
            <legend className="mb-2.5 flex w-full items-baseline justify-between text-body-sm font-semibold">
              Junte um mimo
              <span className="font-normal text-text-muted">opcional</span>
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {offered.map((addOn) => (
                <AddOnOption
                  key={addOn.id}
                  addOn={addOn}
                  checked={addOnIds.includes(addOn.id)}
                  onChange={(checked) => toggleAddOn(addOn.id, checked)}
                />
              ))}
            </div>
          </fieldset>
        ) : null}

        {product.available ? (
          <p
            className={cn(
              "mt-5 flex items-start gap-2 text-body-sm font-semibold",
              today ? "text-whatsapp-text" : "text-text-muted",
            )}
          >
            <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
            {today
              ? `Chega hoje se pedir até ${delivery.sameDayCutoffHour}h`
              : product.sameDayDelivery
                ? "Chega amanhã cedo"
                : "Feito sob encomenda, chega a partir de amanhã"}
            {" · cartão escrito à mão grátis"}
          </p>
        ) : (
          <p className="mt-5 rounded-md bg-warning-subtle px-3 py-2.5 text-body-sm">
            <strong className="font-semibold">Esgotado no momento.</strong> As flores deste arranjo
            estão fora de estação.
          </p>
        )}

        <div className="sticky bottom-0 mt-5 flex flex-col gap-3 border-t border-border bg-bg pt-4 pb-5 md:static md:mt-auto md:pb-8">
          <p aria-live="polite" className="text-body-sm text-text-muted">
            <strong className="font-semibold text-text">
              {product.name}
              {size && product.sizes.length > 1 ? ` ${size.label}` : null}
            </strong>
            {summary.length > 0 ? `, ${summary.join(" + ")}` : null}
            {quantity > 1 ? ` · ${quantity} unidades` : null}
          </p>
          <div className="flex items-center gap-2.5">
            <QuantityStepper value={quantity} onChange={setQuantity} label={product.name} />
            <Button
              size="lg"
              className="min-w-0 flex-1 px-3"
              onClick={addToCart}
              disabled={!product.available}
            >
              <ShoppingBag aria-hidden className="hidden sm:block" />
              {product.available ? `Adicionar à cesta · ${formatPriceShort(total)}` : "Esgotado"}
            </Button>
          </div>
          <a
            href={whatsappLink(
              content.contact.whatsapp,
              `Olá! Tenho uma dúvida sobre o ${product.name}.`,
            )}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-2 self-start rounded-sm text-body-sm font-semibold text-whatsapp-text focus-ring hover:underline"
          >
            <WhatsAppIcon className="size-4" />
            Tirar uma dúvida pelo WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
