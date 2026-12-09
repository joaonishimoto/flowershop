import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductsScreen } from "@/features/dashboard/products-screen";

export const metadata: Metadata = { title: "Produtos" };

export default function Page() {
  // The screen reads the product to open from the address, which is only known in the browser.
  return (
    <Suspense>
      <ProductsScreen />
    </Suspense>
  );
}
