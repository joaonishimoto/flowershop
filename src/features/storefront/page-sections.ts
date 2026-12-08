/**
 * The folds of a storefront page. The banner, the catalogue and the footer
 * always show; the others the shop switches on or off, and the ones after the
 * catalogue it also puts in its own order.
 */
export const fixedSections = ["hero", "catalog", "footer"] as const;
export type FixedSection = (typeof fixedSections)[number];

/** Optional folds above the catalogue, in their place. */
export const beforeSections = ["quiz", "perks", "categories"] as const;
/** Optional folds below the catalogue, in the shop's order. */
export const afterSections = ["howItWorks", "reviews", "visit", "faq"] as const;

export type BeforeSection = (typeof beforeSections)[number];
export type AfterSection = (typeof afterSections)[number];
export type OptionalSection = BeforeSection | AfterSection;

export const sectionInfo: Record<FixedSection | OptionalSection, { name: string; text: string }> = {
  hero: { name: "Banner do topo", text: "A primeira coisa que o cliente vê." },
  catalog: { name: "Catálogo", text: "Os produtos, com filtros e busca." },
  footer: { name: "Rodapé e contato", text: "Endereço, horários e WhatsApp." },
  quiz: { name: "Ajuda para escolher", text: "Convite para o teste que sugere presentes." },
  perks: { name: "Diferenciais", text: "Os pontos fortes da loja, em linha." },
  categories: { name: "Categorias", text: "Atalhos com foto para cada categoria." },
  howItWorks: { name: "Como funciona", text: "O pedido explicado em passos." },
  reviews: { name: "Avaliações", text: "O que os clientes dizem da loja." },
  visit: { name: "A loja", text: "Mapa, fachada e como chegar." },
  faq: { name: "Dúvidas", text: "As perguntas mais comuns." },
};

/** What the shop chose: folds switched off, and the order of the ones after the catalogue. */
export type PageSections = { hidden: OptionalSection[]; order: AfterSection[] };

export const defaultPageSections: PageSections = { hidden: [], order: [...afterSections] };

/** The order to draw: the shop's, with any fold it never placed added at the end. */
export function orderOf(saved: Partial<PageSections> | undefined): AfterSection[] {
  const known = (saved?.order ?? []).filter((id): id is AfterSection =>
    (afterSections as readonly string[]).includes(id),
  );
  return [...new Set([...known, ...afterSections])];
}

export function pageSectionsOf(saved: Partial<PageSections> | undefined): PageSections {
  return { hidden: saved?.hidden ?? [], order: orderOf(saved) };
}
