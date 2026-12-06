import { Hammer } from "lucide-react";

import { ModeToggle } from "@/design-system/components/mode-toggle";
import { LinkButton } from "@/features/shell/link-button";
import { PageContainer } from "@/features/shell/page-container";
import { PageHeader } from "@/features/shell/page-header";
import { EmptyState } from "@/design-system/components/empty-state";
import { routes } from "@/lib/routes";

type AreaPlaceholderProps = { title: string; description: string; phase: string };

/** Page shown for areas whose screens belong to a later phase of the plan. */
export function AreaPlaceholder({ title, description, phase }: AreaPlaceholderProps) {
  return (
    <PageContainer className="flex flex-col gap-8">
      <PageHeader title={title} description={description} actions={<ModeToggle />} />
      <main>
        <EmptyState
          icon={Hammer}
          title={`Chega na ${phase}`}
          description="A fundação e os tokens já estão prontos. As telas desta área entram nas próximas fases do plano."
          action={
            <LinkButton href={routes.designSystem} variant="secondary">
              Ver o design system
            </LinkButton>
          }
        />
      </main>
    </PageContainer>
  );
}
