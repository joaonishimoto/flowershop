import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { listStores } from "@/data/stores";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { Toaster } from "@/design-system/components/toast";
import { ThemeScope } from "@/design-system/themes/theme-scope";
import { BrowserStores } from "@/features/shell/browser-stores";
import { CartDrawer } from "@/features/storefront/cart-drawer";
import { Intro, introInitScript } from "@/features/storefront/intro";
import { ProductDialog } from "@/features/storefront/product-dialog";
import { QuizDialog } from "@/features/storefront/quiz-dialog";
import { SiteHeader } from "@/features/storefront/site-header";
import { loadStorefrontData } from "@/features/storefront/storefront-data";
import { StorefrontProvider } from "@/features/storefront/storefront-provider";
import { TopStrip } from "@/features/storefront/top-strip";
import { resolveCurrentStore } from "@/lib/current-store";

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
  const [current, data] = await Promise.all([resolveCurrentStore(slug), loadStorefrontData(slug)]);
  if (!current || !data) notFound();

  const { store, theme } = current;

  return (
    <ThemeScope theme={theme} className="flex min-h-dvh flex-col">
      <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
      <BrowserStores />
      <StorefrontProvider data={data}>
        <Intro name={store.name} />
        <a
          href="#conteudo"
          className="sr-only focus-ring focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-2"
        >
          Pular para o conteúdo
        </a>
        <TopStrip />
        <SiteHeader />
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-border bg-surface-sunken">
          <div className="mx-auto flex w-full max-w-content flex-wrap items-end justify-between gap-4 px-4 py-8 text-body-sm text-text-muted sm:px-6 lg:px-8">
            <div className="flex flex-col gap-1">
              <p className="font-heading text-subheading text-text">{store.name}</p>
              <p>{store.city}</p>
              <p>Loja de exemplo. Produtos, preços e pedidos são ilustrativos.</p>
            </div>
            <ModeToggle />
          </div>
        </footer>
        <QuizDialog />
        <ProductDialog />
        <CartDrawer />
        <Toaster />
      </StorefrontProvider>
    </ThemeScope>
  );
}
