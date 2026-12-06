import type { ComponentProps } from "react";

type IconProps = Omit<ComponentProps<"svg">, "viewBox" | "children">;

/* Glyphs the icon library does not carry. They size and colour like any other icon. */

export function WhatsAppIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.6-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.5.3-.4v-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.3-.9 2.1 0 .9.4 1.8 1 2.6 1.1 1.6 2.5 2.8 4.2 3.5 1.5.6 2.1.6 2.8.5.8-.1 1.5-.7 1.7-1.3.2-.5.2-1 .1-1.1l-.2-.3z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <rect x={3} y={3} width={18} height={18} rx={5} />
      <circle cx={12} cy={12} r={4} />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

/** Four-petal flower, the mark of "help me choose". */
export function PetalsIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <ellipse cx={12} cy={6.6} rx={3.2} ry={4.4} />
      <ellipse cx={12} cy={17.4} rx={3.2} ry={4.4} />
      <ellipse cx={6.6} cy={12} rx={4.4} ry={3.2} />
      <ellipse cx={17.4} cy={12} rx={4.4} ry={3.2} />
      <circle cx={12} cy={12} r={2.6} className="fill-rating" />
    </svg>
  );
}
