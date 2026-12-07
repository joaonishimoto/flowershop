import qrcode from "qrcode-generator";

import { cn } from "@/lib/cn";

type QrCodeProps = {
  /** What the code opens, usually an address. */
  value: string;
  /** Read by screen readers in place of the drawing. */
  label: string;
  className?: string;
};

/** A QR code drawn black on white in both themes, so any camera reads it. */
export function QrCode({ value, label, className }: QrCodeProps) {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const count = code.getModuleCount();
  // The quiet zone around the code is part of what makes it readable.
  const margin = 2;
  const squares: string[] = [];
  for (let row = 0; row < count; row += 1) {
    for (let column = 0; column < count; column += 1) {
      if (code.isDark(row, column)) squares.push(`M${column + margin} ${row + margin}h1v1h-1z`);
    }
  }
  const side = count + margin * 2;

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${side} ${side}`}
      shapeRendering="crispEdges"
      className={cn("rounded-md paper", className)}
    >
      <path d={squares.join("")} fill="currentColor" />
    </svg>
  );
}
