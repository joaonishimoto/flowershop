"use client";

import { Flower2, Search, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PetalsIcon, WhatsAppIcon } from "@/design-system/components/icons";
import { cn } from "@/lib/cn";
import { formatPriceShort } from "@/lib/format";
import { routes } from "@/lib/routes";
import { whatsappLink } from "@/lib/whatsapp";

import { useFlightsInAir } from "./fly-to-cart";
import { usePageSections } from "./site-store";
import { useStorefront } from "./storefront-provider";
import {
  CART_BUTTON_ID,
  CATALOG_ID,
  scrollToCatalog,
  useStorefrontUi,
  VISIT_ID,
} from "./storefront-ui-store";
import { usePricedCart } from "./use-priced-cart";

/** How far the page scrolls before the header tightens and gains its shadow. */
const SCROLL_THRESHOLD = 40;
/** Categories that fit in the bar beside the logo. The row below the banner lists them all. */
const MENU_CATEGORIES = 3;

function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return scrolled;
}

const menuLink =
  "rounded-pill px-3 py-2 text-body-sm font-medium whitespace-nowrap text-text-muted focus-ring transition-colors duration-base hover:bg-surface-sunken hover:text-text";

function CartButton() {
  const data = useStorefront();
  const cart = usePricedCart(data);
  const setCartOpen = useStorefrontUi((state) => state.setCartOpen);
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  // The badge keeps the old number while a photo flies in, and pops when it lands.
  const inAir = useFlightsInAir();
  const [shown, setShown] = useState(count);
  if (inAir === 0 && shown !== count) setShown(count);

  return (
    <button
      type="button"
      id={CART_BUTTON_ID}
      onClick={() => setCartOpen(true)}
      aria-label={count > 0 ? `Cesta, ${count} ${count === 1 ? "item" : "itens"}` : "Cesta vazia"}
      className="relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-pill bg-brand px-3 text-body-sm font-semibold text-on-brand focus-ring transition-colors duration-base hover:bg-brand-hover sm:px-4"
    >
      <ShoppingBag className="size-5" aria-hidden />
      <span className="hidden sm:inline">Cesta</span>
      {shown > 0 ? (
        <>
          <span className="hidden tabular-nums sm:inline">
            {formatPriceShort(cart.totals.subtotal)}
          </span>
          <span
            key={shown}
            aria-hidden
            className="absolute -top-1 -right-1 flex h-5 min-w-5 animate-pop items-center justify-center rounded-pill bg-accent-solid px-1 text-caption font-bold text-on-accent-solid ring-2 ring-bg"
          >
            {shown}
          </span>
        </>
      ) : null}
    </button>
  );
}

function SearchBox({ className, id }: { className?: string; id: string }) {
  const { slug } = useStorefront();
  const search = useStorefrontUi((state) => state.search);
  const setSearch = useStorefrontUi((state) => state.setSearch);
  const router = useRouter();
  const onHome = usePathname() === routes.storefront(slug);

  const showResults = () => {
    if (onHome) scrollToCatalog();
    else router.push(`${routes.storefront(slug)}#${CATALOG_ID}`);
  };

  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(event) => {
        event.preventDefault();
        showResults();
      }}
    >
      <label htmlFor={id} className="sr-only">
        Buscar no catálogo
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-muted"
        aria-hidden
      />
      <input
        id={id}
        type="search"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          if (onHome && event.target.value.trim() !== "") scrollToCatalog();
        }}
        placeholder="Buscar flores, cestas…"
        autoComplete="off"
        className="h-11 w-full rounded-pill border border-transparent bg-surface-sunken pr-4 pl-11 text-body-sm text-text focus-ring transition-colors duration-base placeholder:text-text-muted focus:border-border-strong focus:bg-surface"
      />
    </form>
  );
}

export { SearchBox };

/** Sticky bar with the brand, the main categories, search, WhatsApp and the cart. */
export function SiteHeader() {
  const { slug, storeName, content, storeId } = useStorefront();
  const visitHidden = usePageSections(storeId).hidden.includes("visit");
  const scrolled = useScrolled();
  const setCategory = useStorefrontUi((state) => state.setCategory);
  const setQuizOpen = useStorefrontUi((state) => state.setQuizOpen);
  const home = routes.storefront(slug);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-sticky border-b border-transparent bg-bg/90 backdrop-blur-md transition-[border-color,box-shadow] duration-slow data-scrolled:border-border data-scrolled:shadow-md"
    >
      <div
        className={cn(
          "mx-auto flex w-full max-w-content items-center gap-3 px-4 transition-[height] duration-slow ease-soft sm:px-6 lg:gap-6 lg:px-8",
          scrolled ? "h-(--c-header-height-compact)" : "h-(--c-header-height)",
        )}
      >
        <Link
          href={home}
          aria-label={`${storeName}, início`}
          className="group mr-auto flex min-w-0 items-center gap-3 rounded-md focus-ring lg:mr-0 lg:shrink-0"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand text-on-brand transition-transform duration-slow ease-soft group-hover:-rotate-6">
            <Flower2 className="size-6" aria-hidden />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-heading text-heading leading-none text-brand-text">
              {storeName}
            </span>
            <span className="mt-1 hidden truncate text-caption font-medium text-text-muted sm:block">
              {content.brandLine}
            </span>
          </span>
        </Link>

        <nav aria-label="Categorias" className="mr-auto hidden shrink-0 items-center lg:flex">
          {content.categories.slice(0, MENU_CATEGORIES).map((category, index) => (
            <Link
              key={category.id}
              href={`${home}#${CATALOG_ID}`}
              onClick={() => setCategory(category.id)}
              className={cn(menuLink, index === MENU_CATEGORIES - 1 && "hidden xl:block")}
            >
              {category.name}
            </Link>
          ))}
          {visitHidden ? null : (
            <Link href={`${home}#${VISIT_ID}`} className={cn(menuLink, "hidden xl:block")}>
              A loja
            </Link>
          )}
          <button
            type="button"
            onClick={() => setQuizOpen(true)}
            className={cn(
              menuLink,
              "flex items-center gap-2 font-semibold text-accent-text hover:bg-accent-subtle hover:text-accent-text",
            )}
          >
            <PetalsIcon className="size-4" />
            Me ajude a escolher
          </button>
        </nav>

        <SearchBox
          id="busca-topo"
          className="hidden w-(--c-search-width) min-w-0 shrink lg:block"
        />

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={whatsappLink(content.contact.whatsapp, "Olá! Vim pelo site e tenho uma dúvida.")}
            target="_blank"
            rel="noopener"
            aria-label="Falar no WhatsApp"
            title="Falar no WhatsApp"
            className="flex size-11 items-center justify-center rounded-pill bg-whatsapp-subtle text-whatsapp-text focus-ring transition-colors duration-base hover:bg-whatsapp hover:text-on-whatsapp"
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
