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
    {
      id: "postcard",
      name: "Cartão-postal",
      text: "A foto vira um postal inclinado, com selo da loja e carimbo de entrega. Afetivo e cheio de charme.",
    },
    {
      id: "garden",
      name: "Jardim desenhado",
      text: "Foto redonda cercada de flores desenhadas que balançam com o vento. Para lojas alegres e coloridas.",
    },
    {
      id: "cinema",
      name: "Tela de cinema",
      text: "Foto na tela toda, com aproximação lenta e o texto no meio. Impacto de abertura de filme.",
    },
  ],
  categories: [
    {
      id: "circles",
      name: "Stories com anel",
      text: "Fotos redondas com anel colorido, como os destaques do Instagram. O anel gira na escolhida.",
    },
    {
      id: "tiles",
      name: "Blocos com foto",
      text: "Quadros grandes com o nome sobre a foto, que aproxima ao passar o mouse.",
    },
    {
      id: "arches",
      name: "Janelas em arco",
      text: "Fotos altas em arco, como as janelas de uma floricultura antiga.",
    },
    {
      id: "polaroids",
      name: "Polaroides",
      text: "Fotos com moldura branca, tortinhas como num mural. Endireitam ao passar o mouse.",
    },
    {
      id: "tags",
      name: "Etiquetas de feira",
      text: "Etiquetas penduradas com foto e nome, que balançam ao toque. Ocupa pouco espaço.",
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
      text: "Um bloco colorido por passo, com o número bem grande que sobe ao aparecer.",
    },
    {
      id: "timeline",
      name: "Linha do tempo",
      text: "Os passos ligados por uma linha que se desenha sozinha, do pedido até a entrega.",
    },
    {
      id: "receipt",
      name: "Comanda da loja",
      text: "Os passos impressos numa comanda de papel, que ganha o carimbo de entregue no fim.",
    },
    {
      id: "flowers",
      name: "Flores que desabrocham",
      text: "Cada passo é uma flor que abre quando o cliente chega nela, ligadas por um caule.",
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
      text: "Uma única avaliação bem grande, com a nota ao lado e aspas que se desenham.",
    },
    {
      id: "whatsapp",
      name: "Prints de conversa",
      text: 'Os elogios chegam como mensagens de WhatsApp, uma depois da outra, com o "digitando".',
    },
    {
      id: "deck",
      name: "Cartas na mesa",
      text: "Uma pilha de cartões: o cliente passa um por um e cada carta voa para o lado.",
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
      text: "Lista numerada que abre uma pergunta por vez, com um bloco de contato ao lado.",
    },
    {
      id: "flip",
      name: "Cartões que viram",
      text: "Cada pergunta é um cartão. Um toque e ele gira para mostrar a resposta.",
    },
    {
      id: "notebook",
      name: "Caderno da florista",
      text: "Folha pautada com margem, e as respostas aparecem como se fossem escritas à mão.",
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
