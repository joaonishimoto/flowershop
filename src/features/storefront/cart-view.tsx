"use client";

import { ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";
import { Field } from "@/design-system/components/field";
import { Input } from "@/design-system/components/input";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { Select } from "@/design-system/components/select";
import { Skeleton } from "@/design-system/components/skeleton";
import { LinkButton } from "@/features/shell/link-button";
import { formatPrice } from "@/lib/format";
import { routes } from "@/lib/routes";

import { useCartStore } from "./cart-store";
import { FlowerArt } from "./flower-art";
import { OrderSummary } from "./order-summary";
import { usePricedCart, type StorefrontData } from "./use-priced-cart";

function CouponForm({ data, applied }: { data: StorefrontData; applied: string | undefined }) {
  const setCoupon = useCartStore((state) => state.setCoupon);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | undefined>();

  if (applied) {
    return (
      <p className="flex items-center justify-between gap-2 text-body-sm">
        <span>
          Cupom <strong>{applied}</strong> aplicado.
        </span>
        <Button variant="ghost" size="sm" onClick={() => setCoupon(data.storeId, null)}>
          Remover
        </Button>
      </p>
    );
  }

  const apply = () => {
    const normalized = code.trim().toUpperCase();
    const coupon = data.delivery.coupons.find((item) => item.code === normalized);
    if (!coupon) {
      setError("Cupom inválido ou vencido.");
      return;
    }
    setError(undefined);
    setCoupon(data.storeId, coupon.code);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      className="flex flex-col gap-2"
    >
      <Field label="Cupom de desconto" optional error={error}>
        {(control) => (
          <div className="flex gap-2">
            <Input
              {...control}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              autoCapitalize="characters"
              autoComplete="off"
            />
            <Button type="submit" variant="secondary" disabled={code.trim() === ""}>
              Aplicar
            </Button>
          </div>
        )}
      </Field>
    </form>
  );
}

export function CartView(data: StorefrontData) {
  const { storeId, slug, delivery } = data;
  const cart = usePricedCart(data);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const setNeighborhood = useCartStore((state) => state.setNeighborhood);

  if (!cart.hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-3" aria-busy="true" aria-label="Carregando a cesta">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Sua cesta está vazia"
        description="Escolha um arranjo no catálogo para começar o pedido."
        action={<LinkButton href={routes.catalog(slug)}>Ver catálogo</LinkButton>}
      />
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-3">
      <ul className="flex min-w-0 flex-col divide-y divide-border lg:col-span-2">
        {cart.lines.map((line) => (
          <li key={line.key} className="flex gap-4 py-4 first:pt-0">
            <div className="relative aspect-4/5 w-20 shrink-0 overflow-hidden rounded-md sm:w-24">
              {line.product.image ? (
                <Image
                  src={line.product.image.src}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <FlowerArt seed={line.product.id} />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col">
                  <Link
                    href={routes.product(slug, line.product.id)}
                    className="rounded-sm font-heading text-subheading font-semibold focus-ring"
                  >
                    {line.product.name}
                  </Link>
                  {line.variant ? (
                    <span className="text-body-sm text-text-muted">{line.variant}</span>
                  ) : null}
                </div>
                <span className="font-semibold whitespace-nowrap tabular-nums">
                  {formatPrice(line.total)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <QuantityStepper
                  value={line.quantity}
                  onChange={(quantity) => setQuantity(storeId, line.key, quantity)}
                  label={line.product.name}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(storeId, line.key)}
                  aria-label={`Remover ${line.product.name}`}
                >
                  <Trash2 aria-hidden />
                  Remover
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24">
        <OrderSummary
          lines={cart.lines}
          totals={cart.totals}
          feeKnown={cart.neighborhood !== null}
          couponCode={cart.coupon?.code}
        >
          <Field label="Bairro ou retirada" hint="A taxa de entrega depende do bairro.">
            {(control) => (
              <Select
                {...control}
                value={cart.neighborhood?.id ?? ""}
                onChange={(event) => setNeighborhood(storeId, event.target.value)}
              >
                <option value="" disabled>
                  Selecione
                </option>
                {delivery.neighborhoods.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.fee === 0 ? "grátis" : formatPrice(item.fee)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <CouponForm data={data} applied={cart.coupon?.code} />
          <LinkButton href={routes.checkout(slug)} size="lg">
            Continuar para a entrega
          </LinkButton>
        </OrderSummary>
        <p className="text-center text-body-sm text-text-muted">
          Cupom de exemplo: {delivery.coupons[0]?.code}
        </p>
      </div>
    </div>
  );
}
