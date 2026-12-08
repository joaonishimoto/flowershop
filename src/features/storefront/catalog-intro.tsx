"use client";

import { ShowcaseCover } from "./showcase-cover";
import { useStorefront } from "./storefront-provider";

/** Title of the catalogue: the cover of the themed showcase on now, or the store's own words. */
export function CatalogIntro({ headingId }: { headingId: string }) {
  const { content, showcase } = useStorefront();
  const themed = showcase?.themed;
  if (themed) {
    return (
      <ShowcaseCover
        name={themed.name}
        text={themed.text}
        cover={themed.cover}
        headingId={headingId}
      />
    );
  }
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
      <h2 id={headingId} className="font-heading text-section">
        {content.catalog.title}
      </h2>
      <p className="max-w-prose text-text-muted lg:max-w-1/2">{content.catalog.text}</p>
    </div>
  );
}
