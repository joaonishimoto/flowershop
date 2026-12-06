import {
  occasionLabel,
  productStyleLabel,
  type Occasion,
  type Product,
  type ProductStyle,
} from "@/data/schemas/product";
import type { AddOn } from "@/data/schemas/store-config";

import type { PriceRange } from "./storefront-ui-store";

export type QuizWho = "mother" | "partner" | "friend" | "family" | "colleague" | "other";
export type QuizBudget = "low" | "mid" | "high" | "top";
export type QuizStyle = ProductStyle | "any";

export type QuizAnswers = {
  occasion: Occasion;
  who: QuizWho;
  budget: QuizBudget;
  style: QuizStyle;
};

type Option<T extends string> = { value: T; label: string; emoji: string };
type Question<K extends keyof QuizAnswers> = {
  key: K;
  title: string;
  options: readonly Option<QuizAnswers[K]>[];
};

export const budgetRanges: Record<QuizBudget, PriceRange> = {
  low: [0, 15000],
  mid: [15000, 20000],
  high: [20000, 30000],
  top: [30000, Number.POSITIVE_INFINITY],
};

export const quizQuestions: readonly [
  Question<"occasion">,
  Question<"who">,
  Question<"budget">,
  Question<"style">,
] = [
  {
    key: "occasion",
    title: "Qual é a ocasião?",
    options: [
      { value: "birthday", label: "Aniversário", emoji: "🎂" },
      { value: "love", label: "Amor e romance", emoji: "❤️" },
      { value: "apology", label: "Pedir desculpas", emoji: "🙏" },
      { value: "thanks", label: "Agradecer", emoji: "💐" },
      { value: "getwell", label: "Melhoras", emoji: "🌤️" },
      { value: "newborn", label: "Nascimento", emoji: "👶" },
      { value: "friendship", label: "Sem motivo, só carinho", emoji: "🤍" },
      { value: "corporate", label: "Empresa ou cliente", emoji: "🏢" },
      { value: "sympathy", label: "Condolências", emoji: "🕊️" },
    ],
  },
  {
    key: "who",
    title: "Para quem é?",
    options: [
      { value: "mother", label: "Mãe ou avó", emoji: "👩‍👧" },
      { value: "partner", label: "Namorada, namorado ou cônjuge", emoji: "💑" },
      { value: "friend", label: "Amiga ou amigo", emoji: "🤝" },
      { value: "family", label: "Alguém da família", emoji: "👪" },
      { value: "colleague", label: "Colega ou cliente", emoji: "💼" },
      { value: "other", label: "Outra pessoa", emoji: "🙂" },
    ],
  },
  {
    key: "budget",
    title: "Quanto quer investir?",
    options: [
      { value: "low", label: "Até R$ 150", emoji: "💚" },
      { value: "mid", label: "De R$ 150 a R$ 200", emoji: "💛" },
      { value: "high", label: "De R$ 200 a R$ 300", emoji: "🧡" },
      { value: "top", label: "Acima de R$ 300", emoji: "❤️" },
    ],
  },
  {
    key: "style",
    title: "Qual estilo combina com a pessoa?",
    options: [
      { value: "romantic", label: "Romântico, com rosas", emoji: "🌹" },
      { value: "colorful", label: "Colorido e alegre", emoji: "🌻" },
      { value: "delicate", label: "Delicado, tons claros", emoji: "🤍" },
      { value: "lasting", label: "Que dure mais (planta ou cesta)", emoji: "🪴" },
      { value: "any", label: "Tanto faz, me surpreenda", emoji: "✨" },
    ],
  },
];

/** The answer of a question, as shown to the customer. */
export function answerLabel<K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]): string {
  const question = quizQuestions.find((item) => item.key === key);
  const option = question?.options.find((item) => item.value === value);
  return option ? `${option.emoji} ${option.label}` : String(value);
}

/** The occasion a person usually stands for, used as a second hint. */
const occasionOfWho: Record<QuizWho, Occasion | null> = {
  mother: "mother",
  partner: "love",
  friend: "friendship",
  family: "birthday",
  colleague: "corporate",
  other: null,
};

const whoLabel: Record<QuizWho, string> = {
  mother: "mãe",
  partner: "quem você ama",
  friend: "amiga ou amigo",
  family: "a família",
  colleague: "colega ou cliente",
  other: "",
};

export type Suggestion = {
  product: Product;
  sizeId: string | null;
  /** What the size holds, such as "18 rosas". */
  sizeDetail: string | undefined;
  addOns: AddOn[];
  /** Price in cents of the suggested size with its extras. */
  total: number;
  reasons: { text: string; warning?: boolean }[];
  matchesOccasion: boolean;
};

type Sized = { id: string | null; detail: string | undefined; price: number };

function sizesOf(product: Product): Sized[] {
  if (product.sizes.length === 0) return [{ id: null, detail: undefined, price: product.price }];
  return product.sizes.map((size) => ({
    id: size.id,
    detail: size.detail ?? size.label,
    price: product.price + size.priceDelta,
  }));
}

const fits = (price: number, [min, max]: PriceRange) => price >= min && price <= max;

/** Extras that bring a product into the budget when no size reaches it on its own. */
function extrasToReach(base: number, range: PriceRange, addOns: AddOn[]): AddOn[] {
  const [min, max] = range;
  const openEnded = !Number.isFinite(max);
  const target = (min + Math.min(max, min + 9000)) / 2;
  const combos: AddOn[][] = addOns.map((addOn) => [addOn]);
  if (openEnded) {
    addOns.forEach((first, index) => {
      addOns.slice(index + 1).forEach((second) => combos.push([first, second]));
    });
  }
  let best: AddOn[] = [];
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const combo of combos) {
    const total = base + combo.reduce((sum, addOn) => sum + addOn.price, 0);
    if (!fits(total, range)) continue;
    const distance = Math.abs(total - target);
    if (distance < bestDistance) {
      best = combo;
      bestDistance = distance;
    }
  }
  return best;
}

function suggest(
  product: Product,
  answers: QuizAnswers,
  addOns: AddOn[],
): Suggestion & { score: number } {
  const range = budgetRanges[answers.budget];
  const sizes = sizesOf(product);
  const reasons: Suggestion["reasons"] = [];
  let score = 0;

  const matchesOccasion = product.occasions.includes(answers.occasion);
  if (matchesOccasion) {
    score += 10;
    reasons.push({ text: `Combina com ${occasionLabel[answers.occasion].toLowerCase()}` });
  }

  const second = occasionOfWho[answers.who];
  if (second && second !== answers.occasion && product.occasions.includes(second)) {
    score += 3;
    reasons.push({ text: `Ótimo para ${whoLabel[answers.who]}` });
  }

  // A romantic bouquet is the wrong message for a colleague or a client.
  const romantic = product.styles?.includes("romantic") ?? false;
  if (answers.who === "colleague" && romantic && !product.occasions.includes("corporate")) {
    score -= 8;
  }

  if (answers.style !== "any" && product.styles?.includes(answers.style)) {
    score += 5;
    reasons.push({ text: `Estilo ${productStyleLabel[answers.style]}` });
  }

  let chosen = sizes.find((size) => fits(size.price, range));
  // With an open-ended budget, the biggest size that reaches the minimum is the best fit.
  if (!chosen && !Number.isFinite(range[1])) {
    chosen = sizes.findLast((size) => size.price >= range[0]);
  }

  let extras: AddOn[] = [];
  if (!chosen && product.takesAddOns !== false && answers.occasion !== "sympathy") {
    const biggest = sizes[sizes.length - 1];
    extras = extrasToReach(biggest.price, range, addOns);
    if (extras.length > 0) chosen = biggest;
  }

  if (chosen && extras.length > 0) {
    score += 6;
    const names = extras.map((addOn) => (addOn.shortName ?? addOn.name).toLowerCase());
    reasons.push({ text: `Montado com ${names.join(" e ")} para caber no orçamento` });
  } else if (chosen) {
    score += 7;
    reasons.push({ text: "Cabe no orçamento" });
  } else {
    const distance = (size: Sized) =>
      size.price < range[0] ? range[0] - size.price : size.price - range[1];
    chosen = sizes.toSorted((a, b) => distance(a) - distance(b))[0];
    const under = chosen.price < range[0];
    score -= Math.min(9, distance(chosen) / 1200) + (under ? 1 : 2);
    reasons.push(
      under
        ? { text: "Mais em conta que o previsto" }
        : { text: "Fica um pouco acima do orçamento", warning: true },
    );
  }

  if (product.bestSeller) {
    score += 1;
    reasons.push({ text: "Um dos mais pedidos da loja" });
  }
  score += (product.popularity ?? 0) / 60;

  return {
    product,
    sizeId: chosen.id,
    sizeDetail: chosen.detail,
    addOns: extras,
    total: chosen.price + extras.reduce((sum, addOn) => sum + addOn.price, 0),
    reasons: reasons.slice(0, 3),
    matchesOccasion,
    score,
  };
}

const SUGGESTIONS = 4;
/** With at least this many products for the occasion, only those are suggested. */
const ENOUGH_FOR_OCCASION = 3;

/** Up to four gifts that match the answers, best first. */
export function recommend(
  answers: QuizAnswers,
  products: Product[],
  addOns: AddOn[],
): Suggestion[] {
  // Funeral pieces are only suggested for condolences, and nothing else is.
  const funeralOnly = (product: Product) =>
    product.occasions.length > 0 && product.occasions.every((item) => item === "sympathy");
  const pool = products.filter(
    (product) =>
      product.available &&
      (answers.occasion === "sympathy"
        ? product.occasions.includes("sympathy")
        : !funeralOnly(product)),
  );
  const ranked = pool
    .map((product) => suggest(product, answers, addOns))
    .toSorted((a, b) => Number(b.matchesOccasion) - Number(a.matchesOccasion) || b.score - a.score);
  const matching = ranked.filter((item) => item.matchesOccasion);
  return (matching.length >= ENOUGH_FOR_OCCASION ? matching : ranked)
    .slice(0, SUGGESTIONS)
    .map((item): Suggestion => ({
      product: item.product,
      sizeId: item.sizeId,
      sizeDetail: item.sizeDetail,
      addOns: item.addOns,
      total: item.total,
      reasons: item.reasons,
      matchesOccasion: item.matchesOccasion,
    }));
}

/** How many products match the occasion and the budget without any extras. */
export function countMatches(answers: QuizAnswers, products: Product[]): number {
  const range = budgetRanges[answers.budget];
  return products.filter(
    (product) =>
      product.available &&
      product.occasions.includes(answers.occasion) &&
      sizesOf(product).some((size) => fits(size.price, range)),
  ).length;
}
