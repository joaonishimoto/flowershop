"use client";

import { ShoppingBag } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { useState } from "react";

import type { Product } from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";
import { Button } from "@/design-system/components/button";
import { Checkbox } from "@/design-system/components/checkbox";
import { QuantityStepper } from "@/design-system/components/quantity-stepper";
import { toast } from "@/design-system/components/toast";
import { LinkButton } from "@/features/shell/link-button";
import { formatPrice } from "@/lib/format";
import { unitPrice } from "@/lib/pricing";
import { routes } from "@/lib/routes";

import { useCartStore } from "./cart-store";

type ProductPurchaseProps = { product: Product; addOns: AddOn[]; slug: string };

/** Size, extras and quantity, with the price updating as the customer chooses. */
export function ProductPurchase({ product, addOns, slug }: ProductPurchaseProps) {
  const add = useCartStore((state) => state.add);
  const [sizeId, setSizeId] = useState<string | null>(product.sizes[0]?.id ?? null);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  const chosen = addOns.filter((addOn) => addOnIds.includes(addOn.id));
  const price = unitPrice(product, sizeId, chosen) * quantity;

  const toggleAddOn = (id: string, checked: boolean) =>
    setAddOnIds((current) => (checked ? [...current, id] : current.filter((item) => item !== id)));

  const addToCart = () => {
    add(product.storeId, { productId: product.id, sizeId, addOnIds, quantity });
    toast(
      `${product.name} está na cesta`,
      <LinkButton href={routes.cart(slug)} size="sm">
        Ver cesta
      </LinkButton>,
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {product.sizes.length > 0 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-body-sm font-semibold">Tamanho</legend>
          <RadioGroup.Root
            aria-label="Tamanho"
            value={sizeId ?? ""}
            onValueChange={setSizeId}
            className="grid grid-cols-3 gap-2"
          >
            {product.sizes.map((size) => (
              <RadioGroup.Item
                key={size.id}
                value={size.id}
                className="flex flex-col items-start rounded-md border border-border-strong bg-surface px-3 py-2 text-left focus-ring transition-colors duration-fast hover:bg-surface-sunken data-[state=checked]:border-brand data-[state=checked]:bg-brand-subtle"
              >
                <span className="font-semibold">{size.label}</span>
                <span className="text-body-sm text-text-muted">
                  {formatPrice(product.price + size.priceDelta)}
                </span>
              </RadioGroup.Item>
            ))}
          </RadioGroup.Root>
        </fieldset>
      ) : null}

      {addOns.length > 0 ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 text-body-sm font-semibold">Quer acrescentar algo?</legend>
          {addOns.map((addOn) => (
            <Checkbox
              key={addOn.id}
              checked={addOnIds.includes(addOn.id)}
              onCheckedChange={(checked) => toggleAddOn(addOn.id, checked === true)}
              label={addOn.name}
              description={`+ ${formatPrice(addOn.price)}`}
            />
          ))}
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <QuantityStepper value={quantity} onChange={setQuantity} label={product.name} />
        <Button
          size="lg"
          className="min-w-0 flex-1"
          onClick={addToCart}
          disabled={!product.available}
        >
          <ShoppingBag aria-hidden />
          {product.available ? `Adicionar · ${formatPrice(price)}` : "Esgotado"}
        </Button>
      </div>
    </div>
  );
}
