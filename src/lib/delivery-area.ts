import type { Neighborhood } from "@/data/schemas/store-config";

/** Where the customer wants the flowers, as the postcode lookup tells it. */
export type Place = {
  /** Eight digits, no hyphen. */
  cep: string;
  street: string;
  district: string;
  city: string;
  state: string;
};

/** Text ready to compare: no accents, no capitals, no punctuation. */
export function placeKey(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "Belo Horizonte, MG" and "Belo Horizonte - MG" are the city "Belo Horizonte". */
export function cityName(text: string): string {
  return text.split(/,| - |\//)[0]?.trim() ?? "";
}

/**
 * How well an area fits a place. Zero means it does not cover it.
 * A listed district beats the rest of the city, and a named city beats a bare name.
 */
function fit(area: Neighborhood, place: Pick<Place, "district" | "city">): number {
  if (area.pickup) return 0;
  const city = placeKey(place.city);
  const district = placeKey(place.district);
  const areaCity = area.city ? placeKey(cityName(area.city)) : "";
  if (areaCity && areaCity !== city) return 0;

  const listed = (area.districts ?? []).map(placeKey).filter(Boolean);
  if (district && listed.includes(district)) return areaCity ? 4 : 3;
  if (listed.length > 0) return 0;

  const name = placeKey(area.name);
  if (district && name === district) return areaCity ? 4 : 3;
  if (areaCity) return 2;
  return name === city ? 1 : 0;
}

/** The area that delivers to a place, or null when the shop does not go there. */
export function findArea(
  areas: readonly Neighborhood[],
  place: Pick<Place, "district" | "city">,
): Neighborhood | null {
  let best: Neighborhood | null = null;
  let bestFit = 0;
  for (const area of areas) {
    const value = fit(area, place);
    if (value > bestFit) {
      best = area;
      bestFit = value;
    }
  }
  return best;
}

/** "Savassi, Belo Horizonte", or only the city when the postcode has no district. */
export function placeLabel(place: Pick<Place, "district" | "city">): string {
  return [place.district, place.city].filter(Boolean).join(", ");
}

/** A district that sits in two areas of the same city, which would make the fee a guess. */
export function repeatedDistrict(
  areas: readonly Pick<Neighborhood, "city" | "districts">[],
): string | null {
  const seen = new Set<string>();
  for (const area of areas) {
    for (const district of area.districts ?? []) {
      const key = `${placeKey(cityName(area.city ?? ""))}|${placeKey(district)}`;
      if (seen.has(key)) return district;
      seen.add(key);
    }
  }
  return null;
}
