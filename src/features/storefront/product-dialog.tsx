"use client";

import { Dialog, PanelContent } from "@/design-system/components/dialog";

import { ProductDetail } from "./product-detail";
import { useStorefront } from "./storefront-provider";
import { returnFocus, useStorefrontUi } from "./storefront-ui-store";

/** The product chosen in the catalogue, opened over the page without leaving it. */
export function ProductDialog() {
  const { products } = useStorefront();
  const productId = useStorefrontUi((state) => state.productId);
  const openProduct = useStorefrontUi((state) => state.openProduct);
  const product = products.find((item) => item.id === productId);

  return (
    <Dialog open={product !== undefined} onOpenChange={(open) => !open && openProduct(null)}>
      {product ? (
        <PanelContent title={product.name} onCloseAutoFocus={returnFocus}>
          {/* The key starts the choices over for each product. */}
          <ProductDetail key={product.id} product={product} onAdded={() => openProduct(null)} />
        </PanelContent>
      ) : null}
    </Dialog>
  );
}
