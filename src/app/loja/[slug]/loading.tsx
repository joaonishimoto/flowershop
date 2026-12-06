import { PageContainer } from "@/features/shell/page-container";
import { CatalogSkeleton } from "@/features/storefront/catalog";

export default function StorefrontLoading() {
  return (
    <PageContainer>
      <CatalogSkeleton />
    </PageContainer>
  );
}
