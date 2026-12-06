import type { Metadata } from "next";

import { DeliveriesScreen } from "@/features/dashboard/deliveries-screen";

export const metadata: Metadata = { title: "Entregas" };

export default function DeliveriesPage() {
  return <DeliveriesScreen />;
}
