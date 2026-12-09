import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap",
    "rounded-(--c-button-radius) text-body-sm font-(--c-button-font-weight)",
    "focus-ring transition-colors duration-fast ease-standard",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand text-on-brand hover:bg-brand-hover",
        secondary: "border border-border-strong bg-surface text-text hover:bg-surface-sunken",
        ghost: "text-text hover:bg-surface-sunken",
        /** Outlined in the brand colour, for the second action beside a primary one. */
        outline:
          "border border-brand-text text-brand-text hover:border-brand hover:bg-brand hover:text-on-brand",
        /** The store's second colour, for the action that mirrors the primary one (money out beside money in). */
        accent: "bg-accent-solid text-on-accent-solid hover:opacity-90",
        /** Confirms something that removes or cancels, such as cancelling an order. */
        danger: "bg-danger-solid text-on-danger-solid hover:opacity-90",
        /** Opens a conversation with the shop. */
        whatsapp: "bg-whatsapp text-on-whatsapp hover:bg-whatsapp-hover",
      },
      size: {
        sm: "h-(--c-control-height-sm) px-3",
        md: "h-(--c-control-height-md) px-4",
        lg: "h-(--c-control-height-lg) px-6 text-body",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}
