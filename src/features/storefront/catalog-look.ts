/**
 * How the storefront's catalogue is laid out: the card, the grid, the filters
 * and the first order. Options taken from the catalogue sites made for small
 * shops; the defaults are the catalogue as it was before the shop chose.
 */
export const catalogCards = ["classic", "tag", "story"] as const;
export type CatalogCard = (typeof catalogCards)[number];

export const catalogFilters = ["occasions", "categories", "none"] as const;
export type CatalogFilter = (typeof catalogFilters)[number];

export const catalogSorts = ["recommended", "best-sellers", "price-asc", "price-desc"] as const;
export type CatalogSort = (typeof catalogSorts)[number];

export const catalogSortLabel: Record<CatalogSort, string> = {
  recommended: "Recomendados",
  "best-sellers": "Mais vendidos",
  "price-asc": "Menor preço",
  "price-desc": "Maior preço",
};

export type CatalogLook = {
  /** The catalogue's own title and line, in place of the sample ones. */
  title?: string;
  text?: string;
  /** "classic": photo, price and a full button; "tag": the price on a tag over the photo; "story": a line about the product. */
  card: CatalogCard;
  /** Products per row on a computer. */
  columns: 3 | 4;
  /** The pills over the grid: by occasion, by category, or none. */
  filters: CatalogFilter;
  /** The number of products beside each pill. */
  counts: boolean;
  /** The first product twice as big, as the highlight of the page. */
  feature: boolean;
  /** The order the grid opens with. */
  sort: CatalogSort;
  /** The "still unsure?" block in the middle of the grid. */
  helper: boolean;
};

export const defaultCatalogLook: CatalogLook = {
  card: "classic",
  columns: 4,
  filters: "occasions",
  counts: false,
  feature: false,
  sort: "recommended",
  helper: true,
};

/** The shop's choices over the defaults, so a look saved before a new option still reads. */
export function catalogLookOf(saved: Partial<CatalogLook> | undefined): CatalogLook {
  return { ...defaultCatalogLook, ...saved };
}
