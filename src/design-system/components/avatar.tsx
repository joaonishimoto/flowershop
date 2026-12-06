import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full bg-brand-subtle font-semibold text-brand-text select-none",
  {
    variants: {
      size: { sm: "size-8 text-caption", md: "size-10 text-body-sm", lg: "size-12 text-body" },
    },
    defaultVariants: { size: "md" },
  },
);

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

type AvatarProps = VariantProps<typeof avatarVariants> & { name: string; className?: string };

/** Initials avatar. The full name is announced to screen readers. */
export function Avatar({ name, size, className }: AvatarProps) {
  return (
    <span role="img" aria-label={name} className={cn(avatarVariants({ size }), className)}>
      {initials(name)}
    </span>
  );
}
