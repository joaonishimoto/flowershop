import type { Metadata } from "next";

import { AreaPlaceholder } from "@/features/shell/area-placeholder";

export const metadata: Metadata = { title: "Super admin" };

export default function AdminPage() {
  return (
    <AreaPlaceholder
      title="Super admin"
      description="Lojas, planos e cobrança da plataforma."
      phase="fase 5"
    />
  );
}
