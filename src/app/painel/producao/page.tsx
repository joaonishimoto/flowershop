import type { Metadata } from "next";

import { ProductionScreen } from "@/features/dashboard/production-screen";

export const metadata: Metadata = { title: "Produção" };

export default function ProductionPage() {
  return <ProductionScreen />;
}
