import { ImageOff } from "lucide-react";
import Image from "next/image";

import type { Product } from "@/data/schemas/product";
import { cn } from "@/lib/cn";

type ProductThumbProps = { image: Product["image"]; size?: "md" | "lg"; className?: string };

/** The product's photo, small, or a neutral mark when it has none. */
export function ProductThumb({ image, size = "md", className }: ProductThumbProps) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-surface-sunken text-text-muted",
        size === "lg" ? "size-20" : "size-12",
        className,
      )}
    >
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="80px"
          // A photo just chosen on the device is still inside the page, not on a server.
          unoptimized={image.src.startsWith("data:")}
          className="object-cover"
        />
      ) : (
        <ImageOff className="size-5" aria-hidden />
      )}
    </span>
  );
}
