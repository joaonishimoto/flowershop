import type { Metadata } from "next";
import { Suspense } from "react";

import { OrdersScreen } from "@/features/dashboard/orders-screen";

export const metadata: Metadata = { title: "Pedidos" };

export default function OrdersPage() {
  // The screen reads its filters from the address, which is only known in the browser.
  return (
    <Suspense>
      <OrdersScreen />
    </Suspense>
  );
}
