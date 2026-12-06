import { z } from "zod";

import { isHexColor } from "./color";

const hexColor = z.string().refine(isHexColor, "Use a 6-digit hex colour, like #b4234a");

/** Corner style of a store. Each option points at a step of the primitive radius scale. */
export const radiusOptions = ["sharp", "soft", "round"] as const;

export const buttonShapes = ["default", "pill"] as const;

/**
 * Everything a store decides about its look. The system derives the rest
 * (hover, subtle tints, text-safe variants, dark mode) from these few values.
 */
export const storeThemeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Main brand colour. */
  brand: hexColor,
  /** Supporting colour, used for highlights such as seasonal badges. */
  accent: hexColor,
  /** CSS font-family for headings. Body text is the same in every store. */
  headingFont: z.string().min(1),
  /** Human name of the heading font, shown in settings and documentation. */
  headingFontName: z.string().min(1),
  radius: z.enum(radiusOptions),
  /** CSS font-family for running text. Left out, the store uses the platform's. */
  bodyFont: z.string().min(1).optional(),
  bodyFontName: z.string().min(1).optional(),
  /**
   * Warm page colours of a storefront: `paper` is the page itself and `linen`
   * the slightly darker bands and wells. Left out, surfaces stay neutral.
   */
  paper: hexColor.optional(),
  linen: hexColor.optional(),
  /** Pill buttons round off completely, whatever the corner style. */
  buttonShape: z.enum(buttonShapes).optional(),
});

export type StoreTheme = z.infer<typeof storeThemeSchema>;
export type RadiusOption = (typeof radiusOptions)[number];
