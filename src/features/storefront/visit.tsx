"use client";

import { MapPin, Phone } from "lucide-react";
import Image from "next/image";

import { buttonVariants } from "@/design-system/components/button";
import { cn } from "@/lib/cn";
import { formatHours } from "@/lib/store-hours";
import { useNow } from "@/lib/use-now";

import { Reveal } from "./reveal";
import { useStorefront } from "./storefront-provider";
import { VISIT_ID } from "./storefront-ui-store";

const maps = (path: string, key: string, place: string) =>
  `https://www.google.com/maps/${path}/?api=1&${key}=${encodeURIComponent(place)}`;

const streetLabel = "absolute text-caption whitespace-nowrap text-text-muted";

/** A drawn neighbourhood map: it places the shop without loading a map service. */
function DrawnMap() {
  const { storeName, content } = useStorefront();
  const { contact } = content;
  const [own, second, third] = contact.mapStreets;
  const place = `${storeName}, ${contact.street}, ${contact.cityLine}`;

  return (
    <div className="relative min-h-80 overflow-hidden rounded-lg border border-border bg-border/70">
      <svg
        aria-hidden
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
      >
        <g className="stroke-bg" strokeWidth={16} fill="none" strokeLinecap="round">
          <path d="M-20 70H620M-20 190H620M-20 310H620M90 -20V420M230 -20V420M370 -20V420M510 -20V420" />
          <path d="M150 -20L620 330M-20 420L330 120" strokeWidth={22} />
        </g>
        <rect x={110} y={210} width={100} height={80} rx={6} className="fill-brand/20" />
        <circle cx={320} cy={262} r={30} className="fill-bg" />
        <circle cx={320} cy={262} r={22} className="fill-brand/25" />
        <path
          d="M160 190H300L320 262"
          fill="none"
          strokeWidth={4}
          strokeDasharray="2 10"
          strokeLinecap="round"
          className="stroke-accent-solid"
        />
        <circle cx={160} cy={190} r={26} className="fill-accent-solid/20" />
        <path
          d="M160 190c-12-16-18-25-18-33a18 18 0 0 1 36 0c0 8-6 17-18 33z"
          className="fill-brand"
        />
        <circle cx={160} cy={157} r={6} className="fill-bg" />
      </svg>
      <p className="absolute top-3 left-3 rounded-md bg-surface px-3.5 py-2.5 shadow-md">
        <strong className="block font-heading text-subheading font-normal">{storeName}</strong>
        <span className="text-caption text-text-muted">{contact.landmark}</span>
      </p>
      {own ? <span className={cn(streetLabel, "top-2/5 right-4")}>{own}</span> : null}
      {second ? (
        <span className={cn(streetLabel, "top-1/10 right-10 hidden sm:block")}>{second}</span>
      ) : null}
      {third ? (
        <span className={cn(streetLabel, "right-4 bottom-1/4 hidden sm:block")}>{third}</span>
      ) : null}
      <a
        href={maps("search", "query", place)}
        target="_blank"
        rel="noopener"
        className="absolute right-3 bottom-3 flex h-(--c-control-height-md) items-center gap-2 rounded-full bg-surface px-4 text-body-sm font-semibold shadow-md focus-ring transition-colors duration-base hover:bg-bg"
      >
        <MapPin className="size-4" aria-hidden />
        Abrir no Google Maps
      </a>
    </div>
  );
}

/** Where the shop is and when it opens, with today's hours standing out. */
export function Visit() {
  const { storeName, content } = useStorefront();
  const { contact, visit, openingHours } = content;
  const now = useNow();
  const weekday = now?.getDay();
  const place = `${storeName}, ${contact.street}, ${contact.cityLine}`;

  return (
    <section
      id={VISIT_ID}
      aria-labelledby="loja-titulo"
      className="mx-auto w-full max-w-content scroll-mt-(--c-header-height) px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20"
    >
      <Reveal className="grid gap-5 lg:grid-cols-5">
        <div className="grid lg:col-span-3">
          <DrawnMap />
        </div>
        <div className="flex flex-col rounded-lg border border-border bg-surface p-5 lg:col-span-2 lg:p-6">
          <div className="relative aspect-16/10 overflow-hidden rounded-md">
            <Image
              src={visit.storefrontPhoto.src}
              alt={visit.storefrontPhoto.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 440px"
              className="object-cover"
            />
          </div>
          <p className="mt-5 text-body-sm font-semibold text-accent-text">{visit.eyebrow}</p>
          <h2 id="loja-titulo" className="mt-1 font-heading text-title">
            {contact.street}
          </h2>
          <p className="mt-2 text-text-muted">
            {contact.cityLine}
            <br />
            {contact.directions}
          </p>
          <dl className="mt-4 flex flex-col divide-y divide-border border-y border-border">
            {openingHours.map((row) => {
              const today = weekday !== undefined && row.weekdays.includes(weekday);
              return (
                <div
                  key={row.label}
                  className={cn(
                    "flex justify-between gap-4 py-2.5",
                    today && "font-bold text-brand-text",
                  )}
                >
                  <dt>
                    {row.label}
                    {today ? <span className="sr-only"> (hoje)</span> : null}
                  </dt>
                  <dd className="tabular-nums">{formatHours(row)}</dd>
                </div>
              );
            })}
          </dl>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <a
              href={maps("dir", "destination", place)}
              target="_blank"
              rel="noopener"
              className={buttonVariants({ variant: "outline" })}
            >
              <MapPin aria-hidden />
              Como chegar
            </a>
            <a
              href={`tel:${contact.phone.replace(/\D/g, "")}`}
              className={buttonVariants({ variant: "outline" })}
            >
              <Phone aria-hidden />
              Ligar
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
