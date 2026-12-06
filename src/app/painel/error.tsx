"use client";

import { TriangleAlert } from "lucide-react";

import { Button } from "@/design-system/components/button";
import { EmptyState } from "@/design-system/components/empty-state";

export default function AreaError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-content px-4 py-6 sm:px-6 lg:px-8">
      <EmptyState
        icon={TriangleAlert}
        title="Algo deu errado nesta tela"
        description="O restante continua funcionando. Tente de novo ou escolha outra opção no menu."
        action={<Button onClick={reset}>Tentar de novo</Button>}
      />
    </div>
  );
}
