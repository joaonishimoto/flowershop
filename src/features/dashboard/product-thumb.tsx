import type { Product } from "@/data/schemas/product";
import { ItemPhoto } from "@/design-system/components/item-photo";

type ProductThumbProps = {
  image: Product["image"];
  size?: "sm" | "md" | "lg";
  sizes?: string;
  className?: string;
};

/** The product's photo, small and in the storefront card's shape, or a neutral mark when it has none. */
export function ProductThumb(props: ProductThumbProps) {
  return <ItemPhoto {...props} />;
}
