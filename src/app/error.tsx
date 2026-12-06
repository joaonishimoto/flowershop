"use client";

import { TriangleAlert } from "lucide-react";

import { Button } from "@/design-system/components/button";
import { PageContainer } from "@/features/shell/page-container";
import { EmptyState } from "@/design-system/components/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageContainer>
      <main>
        <EmptyState
          icon={TriangleAlert}
          title="Algo deu errado"
          description="Não foi possível carregar esta página. Tente de novo em instantes."
          action={<Button onClick={reset}>Tentar de novo</Button>}
        />
      </main>
    </PageContainer>
  );
}
