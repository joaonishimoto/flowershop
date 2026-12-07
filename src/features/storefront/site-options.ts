/**
 * The main sections of a storefront and the looks each one can take. The shop
 * picks one look per section; the first of each list is what a new shop gets.
 */
export const siteSections = ["hero", "categories", "howItWorks", "reviews", "faq"] as const;
export type SiteSection = (typeof siteSections)[number];

export type SiteOption = { id: string; name: string; text: string };

export const siteSectionLabel: Record<SiteSection, string> = {
  hero: "Banner do topo",
  categories: "Categorias",
  howItWorks: "Como funciona",
  reviews: "Avaliações",
  faq: "Dúvidas",
};

export const siteOptions = {
  hero: [
    {
      id: "carousel",
      name: "Carrossel de destaques",
      text: "Foto grande ao fundo e o texto por cima. Bom para quem troca o destaque da semana.",
    },
    {
      id: "stall",
      name: "Vitrine de banca",
      text: "Texto em um bloco na cor da marca, ao lado da foto. Tem cara de loja de bairro.",
    },
    {
      id: "photo",
      name: "Foto em arco",
      text: "Texto de um lado e a foto em arco do outro. Leve e direto.",
    },
    {
      id: "magazine",
      name: "Capa de revista",
      text: "Título bem grande e foto alta, com os números da loja embaixo. Para ateliês autorais.",
    },
    {
      id: "dark",
      name: "Escuro de impacto",
      text: "Fundo escuro que faz a cor das flores saltar. Passa sensação de luxo.",
    },
  ],
  categories: [
    {
      id: "circles",
      name: "Círculos com foto",
      text: "Fotos redondas em uma linha, como destaques do Instagram.",
    },
    {
      id: "tiles",
      name: "Blocos com foto",
      text: "Quadros maiores, com o nome e a quantidade embaixo.",
    },
  ],
  howItWorks: [
    {
      id: "chat",
      name: "Passos com foto e conversa",
      text: "Cada passo com uma foto ou uma conversa de WhatsApp.",
    },
    {
      id: "blocks",
      name: "Blocos de cor numerados",
      text: "Um bloco colorido por passo, com o número bem grande.",
    },
    {
      id: "timeline",
      name: "Linha do tempo",
      text: "Os passos ligados por uma linha, do pedido até a entrega.",
    },
  ],
  reviews: [
    {
      id: "google",
      name: "Avaliações do Google",
      text: "Nota geral e uma fila de comentários que passa devagar.",
    },
    {
      id: "notes",
      name: "Bilhetes",
      text: "Os comentários viram bilhetes presos com fita, como os cartões que voltam para a loja.",
    },
    {
      id: "quote",
      name: "Depoimento em destaque",
      text: "Uma única avaliação bem grande, com a nota ao lado.",
    },
  ],
  faq: [
    {
      id: "florist",
      name: "Respondidas pela florista",
      text: "Foto da florista, assuntos em abas e respostas em formato de conversa.",
    },
    {
      id: "counter",
      name: "Perguntas de balcão",
      text: "Lista simples que abre uma pergunta por vez, com um bloco de contato ao lado.",
    },
  ],
} as const satisfies Record<SiteSection, readonly SiteOption[]>;

export type SiteVariant<Section extends SiteSection> = (typeof siteOptions)[Section][number]["id"];
export type SiteVariants = { [Section in SiteSection]?: SiteVariant<Section> };

/** The look a section takes: the shop's choice when it is still on offer, otherwise the first. */
export function variantOf<Section extends SiteSection>(
  section: Section,
  chosen: string | null | undefined,
): SiteVariant<Section> {
  const options: readonly SiteOption[] = siteOptions[section];
  const found = options.find((option) => option.id === chosen) ?? options[0];
  return found.id as SiteVariant<Section>;
}

/**
 * Reads a preview from the address, written as "faq:counter,hero:dark", so the
 * shop can see a look on its storefront before choosing it.
 */
export function parsePreview(text: string | null): Partial<Record<SiteSection, string>> {
  const preview: Partial<Record<SiteSection, string>> = {};
  for (const part of (text ?? "").split(",")) {
    const [section, id] = part.split(":");
    const known = siteSections.find((item) => item === section);
    if (known && id) preview[known] = id;
  }
  return preview;
}

export const PREVIEW_PARAM = "previa";
