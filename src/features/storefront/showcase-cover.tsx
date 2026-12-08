"use client";

import Image from "next/image";

import { cn } from "@/lib/cn";

type ShowcaseCoverProps = {
  name: string;
  text?: string;
  cover?: { src: string; alt: string };
  /** "page" is the storefront's own size; "preview" fits the panel's form. */
  size?: "page" | "preview";
  /** Makes the name the section's heading, with this id. Left out, as in the preview, it is plain text. */
  headingId?: string;
  className?: string;
};

/**
 * The cover of a themed showcase, over the catalogue: its name and line on a
 * wide photo, or on the brand colour when it has none. The panel shows the
 * same cover while it is filled in.
 */
export function ShowcaseCover({
  name,
  text,
  cover,
  size = "page",
  headingId,
  className,
}: ShowcaseCoverProps) {
  const Name = headingId ? "h2" : "span";
  return (
    <div
      className={cn(
        "relative flex w-full flex-col justify-end gap-1 overflow-hidden rounded-lg",
        size === "page"
          ? "min-h-(--c-showcase-cover-min-height) p-(--c-showcase-cover-padding-lg) sm:aspect-(--c-showcase-cover-ratio-lg) sm:min-h-0"
          : "aspect-(--c-showcase-cover-ratio) p-(--c-showcase-cover-padding)",
        cover ? "bg-surface-sunken text-on-brand" : "bg-brand-subtle text-brand-text",
        className,
      )}
    >
      {cover ? (
        <>
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            sizes={size === "page" ? "(max-width: 1280px) 100vw, 1280px" : "720px"}
            unoptimized={cover.src.startsWith("data:")}
            className="object-cover"
          />
          <span aria-hidden className="absolute inset-0 bg-(image:--c-showcase-cover-shade)" />
        </>
      ) : null}
      <Name
        id={headingId}
        className={cn(
          "relative font-heading font-semibold",
          size === "page" ? "text-section" : "text-heading",
        )}
      >
        {name.trim() || "Nome da vitrine"}
      </Name>
      {text?.trim() ? (
        <p
          className={cn(
            "relative max-w-prose opacity-90",
            size === "page" ? "text-body" : "text-body-sm",
          )}
        >
          {text}
        </p>
      ) : null}
    </div>
  );
}
