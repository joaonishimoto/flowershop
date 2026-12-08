import { Clock, Flower2, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type { StorefrontContent } from "@/data/schemas/storefront";
import { InstagramIcon, WhatsAppIcon } from "@/design-system/components/icons";
import { ModeToggle } from "@/design-system/components/mode-toggle";
import { routes } from "@/lib/routes";
import { whatsappLink } from "@/lib/whatsapp";

import { FoldLink } from "./page-folds";
import { CATALOG_ID, FAQ_ID, VISIT_ID } from "./storefront-ui-store";

const navLink = "rounded-sm text-body-sm font-medium focus-ring hover:underline";
const roundLink =
  "flex size-10 items-center justify-center rounded-full border border-border bg-surface focus-ring transition-colors duration-base hover:border-border-strong [&_svg]:size-4";

function Fact({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0">
      {icon}
      <span>{children}</span>
    </li>
  );
}

type SiteFooterProps = { slug: string; storeName: string; content: StorefrontContent };

/** Closing band: the brand, shortcuts, contact and the practical facts in one line each. */
export function SiteFooter({ slug, storeName, content }: SiteFooterProps) {
  const { contact } = content;
  const home = routes.storefront(slug);
  const hours = content.openingHours
    .map((row) => `${row.label} ${row.opens}h–${row.closes}h`)
    .join(" · ");

  return (
    <footer className="border-t border-border bg-surface-sunken pb-(--c-mobile-bar-height) md:pb-0">
      <div className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <Link href={home} className="flex items-center gap-3 self-start rounded-md focus-ring">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand text-on-brand">
              <Flower2 className="size-6" aria-hidden />
            </span>
            <span className="flex flex-col">
              <span className="font-heading text-heading leading-none text-brand-text">
                {storeName}
              </span>
              <span className="mt-1 text-caption font-medium text-text-muted">
                {content.brandLine}
                {content.foundedYear ? ` desde ${content.foundedYear}` : null}
              </span>
            </span>
          </Link>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href={`${home}#${CATALOG_ID}`} className={navLink}>
              Catálogo
            </Link>
            <FoldLink id="visit" href={`${home}#${VISIT_ID}`} className={navLink}>
              A loja
            </FoldLink>
            <FoldLink id="faq" href={`${home}#${FAQ_ID}`} className={navLink}>
              Dúvidas
            </FoldLink>
          </nav>
          <div className="flex gap-2.5">
            <a
              href={whatsappLink(contact.whatsapp, "Olá! Vim pelo site.")}
              target="_blank"
              rel="noopener"
              aria-label="WhatsApp"
              className={roundLink}
            >
              <WhatsAppIcon />
            </a>
            {contact.instagram ? (
              <a
                href={`https://www.instagram.com/${contact.instagram}`}
                target="_blank"
                rel="noopener"
                aria-label="Instagram"
                className={roundLink}
              >
                <InstagramIcon />
              </a>
            ) : null}
            <a
              href={`tel:${contact.phone.replace(/\D/g, "")}`}
              aria-label={`Ligar para ${contact.phone}`}
              className={roundLink}
            >
              <Phone aria-hidden />
            </a>
          </div>
        </div>
        <ul className="flex flex-col gap-x-8 gap-y-2 border-t border-border pt-5 text-body-sm text-text-muted lg:flex-row lg:flex-wrap">
          <Fact icon={<MapPin aria-hidden />}>
            {contact.street}, {contact.district}
          </Fact>
          <Fact icon={<Clock aria-hidden />}>{hours}</Fact>
          <Fact icon={<ShieldCheck aria-hidden />}>{content.paymentNote}</Fact>
        </ul>
        <div className="flex flex-wrap items-end justify-between gap-4 text-caption text-text-muted">
          <p>
            {content.legalLine}
            {content.sample ? (
              <>
                <br />
                Loja de exemplo. Produtos, preços, avaliações e pedidos são ilustrativos.
              </>
            ) : null}
          </p>
          <ModeToggle />
        </div>
      </div>
    </footer>
  );
}
