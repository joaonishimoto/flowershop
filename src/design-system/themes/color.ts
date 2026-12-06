/** Colour maths used to derive a full, accessible theme from two brand colours. */

type Rgb = readonly [number, number, number];

const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: string): boolean {
  return HEX_PATTERN.test(value);
}

function toRgb(hex: string): Rgb {
  if (!isHexColor(hex)) {
    throw new Error(`Expected a 6-digit hex colour, received "${hex}"`);
  }
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex([r, g, b]: Rgb): string {
  const channel = (n: number) => Math.round(n).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = toRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mixes `amount` (0 to 1) of `target` into `base`. */
export function mix(base: string, target: string, amount: number): string {
  const from = toRgb(base);
  const to = toRgb(target);
  return toHex([
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  ]);
}

/**
 * Returns `color` nudged toward `toward` in small steps until it reaches
 * `minimum` contrast against `against`. Returns it untouched if it already does.
 */
export function ensureContrast(
  color: string,
  against: string,
  minimum: number,
  toward: string,
): string {
  for (let step = 0; step <= 20; step += 1) {
    const candidate = mix(color, toward, step / 20);
    if (contrastRatio(candidate, against) >= minimum) return candidate;
  }
  return toward;
}

/** Picks whichever of the two inks reads best on top of `background`. */
export function readableInk(background: string, light: string, dark: string): string {
  return contrastRatio(light, background) >= contrastRatio(dark, background) ? light : dark;
}
