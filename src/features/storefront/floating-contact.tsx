"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { PetalsIcon, WhatsAppIcon } from "@/design-system/components/icons";
import { formatPriceShort } from "@/lib/format";
import { routes } from "@/lib/routes";
import { whatsappLink } from "@/lib/whatsapp";

import { useShopStatus } from "./faq";
import { useStorefront } from "./storefront-provider";
import { useStorefrontUi } from "./storefront-ui-store";
import { usePricedCart } from "./use-priced-cart";

/** How long the visitor browses before the florist offers help. */
const NUDGE_DELAY_MS = 12_000;
const NUDGE_KEY = "flowershop:nudge";

/** Shows the florist's offer of help once per visit, after a while on the page. */
function useNudge(): [visible: boolean, dismiss: () => void] {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem(NUDGE_KEY)) return;
    const timer = window.setTimeout(() => setVisible(true), NUDGE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);
  const dismiss = () => {
    sessionStorage.setItem(NUDGE_KEY, "1");
    setVisible(false);
  };
  return [visible, dismiss];
}

/** Floating shortcut to the florist, on screens with room for it. */
export function FloatingContact() {
  const { content } = useStorefront();
  const { florist, contact } = content;
  const status = useShopStatus();
  const [nudge, dismiss] = useNudge();

  return (
    <aside
      aria-label="Fale com a florista"
      className="pointer-events-none fixed right-5 bottom-5 z-sticky hidden flex-col items-end gap-2.5 md:flex"
    >
      {nudge ? (
        <div
          role="status"
          className="pointer-events-auto relative w-(--c-nudge-width) animate-pop-in rounded-md bg-surface-raised py-3 pr-10 pl-4 text-body-sm shadow-lg"
        >
          <strong className="block font-semibold">Oi, eu sou {florist.name}.</strong>
          {florist.nudge}
          <button
            type="button"
            onClick={dismiss}
            aria-label="Fechar recado"
            className="absolute top-1.5 right-1.5 flex size-8 items-center justify-center rounded-full text-text-muted focus-ring hover:bg-surface-sunken"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      <a
        href={whatsappLink(contact.whatsapp, "Olá! Vim pelo site e quero ajuda para escolher.")}
        target="_blank"
        rel="noopener"
        onClick={dismiss}
        className="group pointer-events-auto flex items-center gap-3 rounded-full bg-surface-raised py-1.5 pr-1.5 pl-5 shadow-lg focus-ring transition-transform duration-base ease-soft hover:-translate-y-0.5"
      >
        <span className="flex flex-col text-body-sm">
          <strong className="font-semibold">Fale com a florista</strong>
          <span className="text-caption font-semibold text-whatsapp-text">
            {status === null || status.open
              ? "responde em minutos"
              : "responde quando a loja abrir"}
          </span>
        </span>
        <span className="relative size-12 shrink-0">
          <span className="relative block size-full overflow-hidden rounded-full">
            <Image src={florist.avatar.src} alt="" fill sizes="48px" className="object-cover" />
          </span>
          <span className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-whatsapp text-on-whatsapp ring-2 ring-surface-raised">
            <WhatsAppIcon className="size-3" />
          </span>
        </span>
      </a>
    </aside>
  );
}

/** Bar fixed to the bottom of phones: WhatsApp, and the cart or the gift quiz. */
export function MobileBar() {
  const data = useStorefront();
  const cart = usePricedCart(data);
  const setCartOpen = useStorefrontUi((state) => state.setCartOpen);
  const setQuizOpen = useStorefrontUi((state) => state.setQuizOpen);
  const pathname = usePathname();
  const count = cart.lines.reduce((sum, line) => sum + line.quantity, 0);

  // The cart page and the checkout already end in their own button.
  if (pathname === routes.cart(data.slug) || pathname === routes.checkout(data.slug)) return null;

  return (
    <aside
      aria-label="Atalhos"
      className="fixed inset-x-0 bottom-0 z-sticky flex gap-2.5 p-3 md:hidden"
    >
      <a
        href={whatsappLink(data.content.contact.whatsapp, "Olá! Vim pelo site.")}
        target="_blank"
        rel="noopener"
        aria-label="Falar no WhatsApp"
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-whatsapp text-on-whatsapp shadow-lg focus-ring"
      >
        <WhatsAppIcon className="size-6" />
      </a>
      {count > 0 ? (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-brand px-5 text-body-sm font-semibold text-on-brand shadow-lg focus-ring"
        >
          <span
            key={count}
            aria-hidden
            className="flex h-6 min-w-6 animate-pop items-center justify-center rounded-full bg-accent-solid px-1.5 text-caption font-bold text-on-accent-solid"
          >
            {count}
          </span>
          Ver cesta
          <span className="sr-only">, {count === 1 ? "1 item" : `${count} itens`}</span>
          <span className="ml-auto tabular-nums">{formatPriceShort(cart.totals.subtotal)}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setQuizOpen(true)}
          className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-brand px-5 text-body-sm font-semibold text-on-brand shadow-lg focus-ring"
        >
          <PetalsIcon className="size-4" />
          Me ajude a escolher
        </button>
      )}
    </aside>
  );
}
