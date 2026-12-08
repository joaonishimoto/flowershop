import { ImageOff } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/cn";

type ItemPhotoProps = {
  image?: { src: string; alt: string };
  /** sm for lines of an order, md for lists, lg for forms. */
  size?: "sm" | "md" | "lg";
  /** How wide the photo is drawn, for the image loader, when a class makes it bigger than its size. */
  sizes?: string;
  className?: string;
};

const widths = {
  sm: "w-(--c-item-photo-sm)",
  md: "w-(--c-item-photo-md)",
  lg: "w-(--c-item-photo-lg)",
} as const;

/**
 * A small photo of something the store sells, in the same 4:5 shape as the
 * storefront's product card, so every list previews what the customer sees.
 */
export function ItemPhoto({ image, size = "md", sizes = "80px", className }: ItemPhotoProps) {
  return (
    <span
      className={cn(
        "relative flex aspect-(--c-product-photo-ratio) shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-sunken text-text-muted",
        widths[size],
        className,
      )}
    >
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          // A photo just chosen on the device is still inside the page, not on a server.
          unoptimized={image.src.startsWith("data:")}
          className="object-cover"
        />
      ) : (
        <ImageOff className={size === "sm" ? "size-4" : "size-5"} aria-hidden />
      )}
    </span>
  );
}
