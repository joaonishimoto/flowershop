import { PageContainer } from "@/features/shell/page-container";

export default function Loading() {
  return (
    <PageContainer className="flex flex-col gap-4" aria-busy="true" aria-label="Carregando">
      <div className="h-10 w-1/2 animate-pulse rounded-md bg-surface-sunken" />
      <div className="h-4 w-2/3 animate-pulse rounded-md bg-surface-sunken" />
      <div className="h-64 animate-pulse rounded-lg bg-surface-sunken" />
    </PageContainer>
  );
}
