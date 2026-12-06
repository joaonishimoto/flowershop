import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { listStores } from "@/data/stores";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { Toaster } from "@/design-system/components/toast";
import { ThemeScope } from "@/design-system/themes/theme-scope";
import { BrowserStores } from "@/features/shell/browser-stores";
import { CartLink } from "@/features/storefront/cart-link";
import { resolveCurrentStore } from "@/lib/current-store";
import { routes } from "@/lib/routes";

export async function generateStaticParams() {
  const stores = await listStores();
  return stores.map((store) => ({ slug: store.slug }));
}

export async function generateMetadata({ params }: LayoutProps<"/loja/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) return { title: "Loja não encontrada" };
  return {
    title: { default: current.store.name, template: `%s · ${current.store.name}` },
    description: current.store.tagline,
  };
}

export default async function StorefrontLayout({ children, params }: LayoutProps<"/loja/[slug]">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const { store, theme } = current;

  return (
    <ThemeScope theme={theme} className="flex min-h-dvh flex-col">
      <BrowserStores />
      <a
        href="#conteudo"
        className="sr-only focus-ring focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-sticky border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-content items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
          <Link
            href={routes.storefront(store.slug)}
            className="mr-auto truncate rounded-sm font-heading text-heading font-semibold focus-ring"
          >
            {store.name}
          </Link>
          <nav aria-label="Principal">
            <Link
              href={routes.catalog(store.slug)}
              className="rounded-md px-3 py-2 text-body-sm font-semibold focus-ring transition-colors duration-fast hover:bg-surface-sunken"
            >
              Catálogo
            </Link>
          </nav>
          <ModeToggle compact />
          <CartLink storeId={store.id} href={routes.cart(store.slug)} />
        </div>
      </header>
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex w-full max-w-content flex-col gap-1 px-4 py-8 text-body-sm text-text-muted sm:px-6 lg:px-8">
          <p className="font-heading text-subheading font-semibold text-text">{store.name}</p>
          <p>{store.city}</p>
          <p>Loja de exemplo. Produtos, preços e pedidos são ilustrativos.</p>
        </div>
      </footer>
      <Toaster />
    </ThemeScope>
  );
}
