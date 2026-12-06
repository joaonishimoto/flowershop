import { SearchX } from "lucide-react";

import { LinkButton } from "@/features/shell/link-button";
import { PageContainer } from "@/features/shell/page-container";
import { StateMessage } from "@/features/shell/state-message";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <PageContainer>
      <main>
        <StateMessage
          icon={SearchX}
          title="Página não encontrada"
          description="O endereço pode ter mudado ou a loja não existe mais."
          action={<LinkButton href={routes.home}>Voltar ao início</LinkButton>}
        />
      </main>
    </PageContainer>
  );
}
