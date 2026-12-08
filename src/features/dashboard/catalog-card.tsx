"use client";

import { Ellipsis, ImageOff, Pencil, Plus } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/design-system/components/dropdown-menu";
import { cn } from "@/lib/cn";

export type CardStatus = { tone: "on" | "off"; label: string };

/** Round button over the photo, for the card's quick actions. */
export const cardActionClass =
  "flex size-(--c-catalog-action-size) items-center justify-center rounded-full bg-surface text-text-muted shadow-sm focus-ring transition-[color,background-color,opacity,scale] duration-base ease-soft hover:scale-110 hover:text-text motion-reduce:transition-none";

/** With a mouse, a quick action shows only while the card is pointed at or focused. */
export const hiddenUntilHover =
  "data-[state=open]:opacity-100 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100";

type CatalogCardProps = {
  name: string;
  image?: { src: string; alt: string };
  /** Price already formatted, shown first under the name. */
  price: string;
  /** Short detail after the price, such as the type or "Caixa com 9". */
  meta?: string;
  /** Badge over the photo. Left out for things that are always on sale. */
  status?: CardStatus;
  /** Second badge over the photo, such as "Mais vendido". */
  highlight?: ReactNode;
  /** What keeps it from selling well, in the shop's words. */
  warning?: ReactNode;
  /** A control at the right of the name, such as the on-sale switch. */
  control?: ReactNode;
  /** A one-tap action at the top left of the photo, such as marking a best seller. */
  quickAction?: ReactNode;
  /** Items of the "more actions" menu. */
  menu: ReactNode;
  menuLabel: string;
  onOpen: () => void;
  openLabel: string;
};

/** One thing the shop sells, as a photo card: the catalogue and the extras share it. */
export function CatalogCard({
  name,
  image,
  price,
  meta,
  status,
  highlight,
  warning,
  control,
  quickAction,
  menu,
  menuLabel,
  onOpen,
  openLabel,
}: CatalogCardProps) {
  const off = status?.tone === "off";

  return (
    <li className="group @container relative flex min-w-0 flex-col overflow-hidden rounded-md border border-border bg-surface transition-[translate,box-shadow,border-color] duration-slow ease-soft focus-within:border-border-strong hover:-translate-y-1 hover:border-border-strong hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <button
        type="button"
        onClick={onOpen}
        aria-label={openLabel}
        className="relative block aspect-(--c-catalog-photo-ratio) w-full overflow-hidden bg-surface-sunken focus-ring"
      >
        {image ? (
          <Image
            src={image.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 768px) 33vw, 50vw"
            // A photo just chosen on the device is still inside the page, not on a server.
            unoptimized={image.src.startsWith("data:")}
            className={cn(
              "object-cover transition-[scale,filter,opacity] duration-slower ease-soft group-hover:scale-105 motion-reduce:transition-none",
              off && "opacity-60 grayscale",
            )}
          />
        ) : (
          <span className="flex size-full flex-col items-center justify-center gap-1 text-text-muted">
            <ImageOff className="size-6" aria-hidden />
            <span className="text-caption font-medium">Sem foto</span>
          </span>
        )}
        {/* On hover the photo darkens at the foot and says what a click does. */}
        <span
          className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 justify-center bg-linear-to-t from-overlay to-transparent pt-10 pb-3 opacity-0 transition-[opacity,translate] duration-slow ease-soft group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
          aria-hidden
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-caption font-semibold text-text shadow-sm">
            <Pencil className="size-3.5" />
            Editar
          </span>
        </span>
      </button>

      {/* Top left: the one-tap action (such as the best-seller star), then the badges. */}
      {quickAction || status || highlight ? (
        <div className="absolute top-2 left-2 flex flex-wrap items-center gap-1.5 pr-12">
          {quickAction}
          {status ? (
            <span
              className={cn(
                "pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-0.5 text-caption font-semibold shadow-sm",
                off ? "text-accent-text" : "text-text",
              )}
            >
              <span
                className={cn("size-2 rounded-full", off ? "bg-accent-solid" : "bg-brand")}
                aria-hidden
              />
              {status.label}
            </span>
          ) : null}
          {highlight ? <span className="pointer-events-none contents">{highlight}</span> : null}
        </div>
      ) : null}

      {/* Top right: the "more actions" menu. */}
      <div className="absolute top-2 right-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={menuLabel}
            className={cn(cardActionClass, hiddenUntilHover)}
          >
            <Ellipsis className="size-4" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">{menu}</DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-(--c-catalog-body-padding)">
        <div className="flex min-w-0 flex-col">
          <p
            className="line-clamp-2 font-heading text-(length:--c-catalog-title-size) leading-(--s-leading-heading) font-semibold"
            title={name}
          >
            {name}
          </p>
          {meta ? (
            <p className="truncate text-(length:--c-catalog-meta-size) leading-(--s-leading-body) text-text-muted">
              {meta}
            </p>
          ) : null}
          {warning}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <span className="text-(length:--c-catalog-title-size) leading-(--s-leading-heading) font-bold tabular-nums">
            {price}
          </span>
          {control}
        </div>
      </div>
    </li>
  );
}

/** The last card of a grid: a dashed slot that starts a new item. */
export function NewCard({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <li className="min-h-(--c-catalog-new-min-height)">
      <button
        type="button"
        onClick={onClick}
        className="flex size-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-border-strong text-body-sm font-semibold text-text-muted focus-ring transition-colors duration-base hover:border-brand hover:bg-brand-subtle hover:text-brand-text [&>span]:transition-transform [&>span]:duration-slow [&>span]:ease-soft hover:[&>span]:scale-110 hover:[&>span]:rotate-90 motion-reduce:[&>span]:transition-none"
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-subtle text-brand-text">
          <Plus className="size-5" aria-hidden />
        </span>
        {label}
      </button>
    </li>
  );
}

/** Grid the cards sit in: two or three columns on small screens, then as many as fit once the screen is wide. */
export function CatalogGrid({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-(--c-catalog-grid-columns) lg:gap-6">
      {children}
    </ul>
  );
}
