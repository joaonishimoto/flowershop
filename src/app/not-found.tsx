import { SearchX } from "lucide-react";

import { LinkButton } from "@/features/shell/link-button";
import { PageContainer } from "@/features/shell/page-container";
import { EmptyState } from "@/design-system/components/empty-state";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <PageContainer>
      <main>
        <EmptyState
          icon={SearchX}
          title="Página não encontrada"
          description="O endereço pode ter mudado ou a loja não existe mais."
          action={<LinkButton href={routes.home}>Voltar ao início</LinkButton>}
        />
      </main>
    </PageContainer>
  );
}
