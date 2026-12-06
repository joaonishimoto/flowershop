import type { Metadata } from "next";

import { AreaPlaceholder } from "@/features/shell/area-placeholder";

export const metadata: Metadata = { title: "Painel" };

export default function DashboardPage() {
  return (
    <AreaPlaceholder
      title="Painel da floricultura"
      description="Dashboard, pedidos, produção, produtos, clientes, caixa e configurações."
      phase="fase 4"
    />
  );
}
