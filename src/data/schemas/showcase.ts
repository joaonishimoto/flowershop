import { z } from "zod";

/** Which products a showcase shows: every product, or only the ones the shop picked. */
export const showcaseScopes = ["all", "picked"] as const;
export type ShowcaseScope = (typeof showcaseScopes)[number];

/** When a themed showcase is on: switched off, on until switched off, or between two dates. */
export const showcaseSchedules = ["off", "on", "dates"] as const;
export type ShowcaseSchedule = (typeof showcaseSchedules)[number];

/** The products of a showcase and their order. With "all", the picked ones come first. */
const selectionSchema = z.object({
  scope: z.enum(showcaseScopes),
  productIds: z.array(z.string().min(1)),
});
export type ShowcaseSelection = z.infer<typeof selectionSchema>;

/**
 * A themed showcase, such as a commemorative date or a season. While it is on,
 * it takes the place of the everyday showcase on the storefront.
 */
export const showcaseSchema = selectionSchema.extend({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Line shown on the cover, under the name. */
  text: z.string().optional(),
  cover: z.object({ src: z.string().min(1), alt: z.string() }).optional(),
  schedule: z.enum(showcaseSchedules),
  /** First and last day on the storefront (YYYY-MM-DD), when the schedule is "dates". */
  startsOn: z.iso.date().optional(),
  endsOn: z.iso.date().optional(),
});
export type Showcase = z.infer<typeof showcaseSchema>;

/** Everything a store sets about its showcases. Mirrors the future showcase tables. */
export const showcaseSetSchema = z.object({
  /** The everyday showcase, shown when no themed one is on. */
  main: selectionSchema,
  /** Themed showcases. When two are on at once, the first in the list wins. */
  themed: z.array(showcaseSchema),
});
export type ShowcaseSet = z.infer<typeof showcaseSetSchema>;

export const emptyShowcaseSet: ShowcaseSet = {
  main: { scope: "all", productIds: [] },
  themed: [],
};
