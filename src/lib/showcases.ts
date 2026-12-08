import type { Product } from "@/data/schemas/product";
import type { Showcase, ShowcaseSelection, ShowcaseSet } from "@/data/schemas/showcase";
import type { UpcomingDate } from "@/lib/commemorative-dates";
import { formatDayMonth } from "@/lib/format";

/** The address param that shows a showcase on the storefront before it is on: "?vitrine=id". */
export const SHOWCASE_PREVIEW_PARAM = "vitrine";

export type ShowcaseState = "live" | "scheduled" | "ended" | "off";

/** Where a themed showcase stands on a given day (YYYY-MM-DD). */
export function showcaseState(showcase: Showcase, today: string): ShowcaseState {
  if (showcase.schedule === "off") return "off";
  if (showcase.schedule === "on") return "live";
  if (showcase.startsOn && today < showcase.startsOn) return "scheduled";
  if (showcase.endsOn && today > showcase.endsOn) return "ended";
  return "live";
}

/**
 * The themed showcase the storefront shows today: one asked for by id (a
 * preview) wins, then the first that is on. Null means the everyday one.
 */
export function liveShowcase(
  set: ShowcaseSet | undefined,
  today: string,
  previewId?: string | null,
): Showcase | null {
  if (!set) return null;
  const preview = previewId ? set.themed.find((item) => item.id === previewId) : undefined;
  return preview ?? set.themed.find((item) => showcaseState(item, today) === "live") ?? null;
}

/** The products a showcase shows, in its order: the picked ones first, then the rest if "all". */
export function arrangeProducts<P extends Pick<Product, "id">>(
  products: readonly P[],
  selection: ShowcaseSelection,
): P[] {
  const byId = new Map(products.map((product) => [product.id, product]));
  const picked = selection.productIds.flatMap((id) => byId.get(id) ?? []);
  if (selection.scope === "picked") return picked;
  const chosen = new Set(selection.productIds);
  return [...picked, ...products.filter((product) => !chosen.has(product.id))];
}

/** The period in words: "26 de abr. a 10 de mai.", "A partir de 26 de abr.". */
export function periodLabel(showcase: Pick<Showcase, "startsOn" | "endsOn">): string {
  const { startsOn, endsOn } = showcase;
  if (startsOn && endsOn) return `${formatDayMonth(startsOn)} a ${formatDayMonth(endsOn)}`;
  if (startsOn) return `A partir de ${formatDayMonth(startsOn)}`;
  return endsOn ? `Até ${formatDayMonth(endsOn)}` : "Sem data";
}

/** Days before a date that its showcase goes up, so customers have time to order. */
export const LEAD_DAYS = 14;

function shiftDay(isoDay: string, days: number): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** A themed showcase ready to fill in for an upcoming date: up some days before, down on the day. */
export function showcaseForDate(date: UpcomingDate, today: string, id: string): Showcase {
  const startsOn = shiftDay(date.date, -LEAD_DAYS);
  return {
    id,
    name: date.name,
    scope: "picked",
    productIds: [],
    schedule: "dates",
    startsOn: startsOn < today ? today : startsOn,
    endsOn: date.date,
  };
}
