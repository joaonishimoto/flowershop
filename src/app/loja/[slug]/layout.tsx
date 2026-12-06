import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { listStores } from "@/data/stores";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { ThemeScope } from "@/design-system/themes/theme-scope";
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
  return { title: { absolute: current.store.name }, description: current.store.tagline };
}

export default async function StorefrontLayout({ children, params }: LayoutProps<"/loja/[slug]">) {
  const { slug } = await params;
  const current = await resolveCurrentStore(slug);
  if (!current) notFound();

  const { store, theme } = current;

  return (
    <ThemeScope theme={theme} className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-sticky border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-content items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href={routes.storefront(store.slug)}
            className="rounded-sm font-heading text-heading font-semibold focus-ring"
          >
            {store.name}
          </Link>
          <ModeToggle />
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border">
        <p className="mx-auto w-full max-w-content px-4 py-6 text-body-sm text-text-muted sm:px-6 lg:px-8">
          {store.name} · {store.city} · Loja de exemplo
        </p>
      </footer>
    </ThemeScope>
  );
}
