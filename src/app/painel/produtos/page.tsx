import type { Metadata } from "next";

import { ProductsScreen } from "@/features/dashboard/products-screen";

export const metadata: Metadata = { title: "Produtos" };

export default function Page() {
  return <ProductsScreen />;
}
