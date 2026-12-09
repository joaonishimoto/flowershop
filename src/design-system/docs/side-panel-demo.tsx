"use client";

import { Button } from "@/design-system/components/button";
import { SidePanel } from "@/design-system/components/side-panel";

/** The panel docked beside a list, in a small frame. */
export function SidePanelDemo() {
  return (
    <div className="flex h-80 overflow-hidden rounded-lg border border-border">
      <div className="flex-1 bg-surface-sunken" />
      <SidePanel
        className="static h-full"
        title="Pedido Nº 1038"
        description="Feito às 09:12 por Ana Martins"
        onNext={() => {}}
        onClose={() => {}}
        footer={<Button size="sm">Começar a produção</Button>}
      >
        <p className="text-body-sm text-text-muted">Itens, cartão, pagamento e andamento.</p>
      </SidePanel>
    </div>
  );
}
