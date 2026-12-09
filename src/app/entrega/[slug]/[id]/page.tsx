import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CourierScreen } from "@/features/courier/courier-screen";
import { StoreThemeScope } from "@/features/storefront/store-theme-scope";
import { resolveCurrentStore } from "@/lib/current-store";

export const metadata: Metadata = {
  title: "Entrega",
  // A link for one person, never for search engines.
  robots: { index: false, follow: false },
};

/**
 * The courier's page for one order. It opens without signing in: whoever has
 * the link sees this delivery and can mark it as delivered. With the backend,
 * the address will carry a random code per order instead of the order id.
 */
export default async function CourierPage({ params }: PageProps<"/entrega/[slug]/[id]">) {
  const { slug, id } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  return (
    <StoreThemeScope theme={current.theme} storeId={current.store.id} className="min-h-dvh bg-bg">
      <main className="mx-auto w-full max-w-(--c-courier-width) px-4 py-6">
        <CourierScreen store={current.store} orderId={decodeURIComponent(id)} />
      </main>
    </StoreThemeScope>
  );
}
